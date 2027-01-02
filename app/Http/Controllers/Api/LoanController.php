<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RejectLoanRequest;
use App\Http\Requests\ReturnLoanRequest;
use App\Http\Requests\StoreLoanRequest;
use App\Http\Requests\UpdateLoanRequest;
use App\Http\Resources\LoanResource;
use App\Models\Item;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoanController extends Controller
{
    private const RELATIONS = ['user', 'approver', 'items.item.category', 'items.item.laboratory'];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Loan::with(self::RELATIONS)
            ->when(! $user->isAdmin(), fn ($q) => $q->where('user_id', $user->id))
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(fn ($w) => $w
                ->where('loan_code', 'like', "%{$search}%")
                ->orWhere('purpose', 'like', "%{$search}%")
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"))))
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', $status))
            ->when($request->boolean('overdue'), fn ($q) => $q->overdue())
            ->latest('id');

        return $this->listing($request, $query, LoanResource::class, 'Daftar peminjaman berhasil diambil.');
    }

    public function show(Request $request, Loan $loan): JsonResponse
    {
        $this->ownerOrAdmin($request, $loan);

        return $this->respond($loan, 'Detail peminjaman berhasil diambil.');
    }

    public function store(StoreLoanRequest $request): JsonResponse
    {
        $data = $request->validated();

        $loan = DB::transaction(function () use ($request, $data) {
            $this->checkStock($data['items']);

            $loan = $request->user()->loans()->create([
                ...$request->safe()->only(['borrow_date', 'due_date', 'purpose']),
                'loan_code' => (string) Str::uuid(),
                'status' => 'pending',
            ]);
            $loan->update(['loan_code' => sprintf('LP-%s-%03d', now()->format('Ym'), $loan->id)]);
            $loan->items()->createMany($data['items']);

            return $loan;
        });

        return $this->respond($loan, 'Pengajuan peminjaman berhasil dikirim.', 201);
    }

    public function update(UpdateLoanRequest $request, Loan $loan): JsonResponse
    {
        abort_unless($loan->user_id === $request->user()->id, 403, 'Tidak memiliki izin.');

        $this->transition($loan, 'pending', 'diubah', function (Loan $loan) use ($request) {
            $loan->update($request->safe()->only(['borrow_date', 'due_date', 'purpose']));

            if ($items = $request->validated('items')) {
                $this->checkStock($items);
                $loan->items()->delete();
                $loan->items()->createMany($items);
            }
        });

        return $this->respond($loan, 'Pengajuan peminjaman berhasil diperbarui.');
    }

    public function cancel(Request $request, Loan $loan): JsonResponse
    {
        $this->ownerOrAdmin($request, $loan);
        $this->transition($loan, 'pending', 'dibatalkan', fn (Loan $loan) => $loan->update(['status' => 'cancelled']));

        return $this->respond($loan, 'Pengajuan peminjaman berhasil dibatalkan.');
    }

    public function approve(Request $request, Loan $loan): JsonResponse
    {
        $this->transition($loan, 'pending', 'disetujui', function (Loan $loan) use ($request) {
            $lines = $loan->items()->get();
            $items = $this->checkStock($lines->toArray());

            foreach ($lines as $line) {
                $items[$line->item_id]->decrement('available_stock', $line->quantity);
            }

            $loan->update(['status' => 'approved', 'approved_by' => $request->user()->id]);
        });

        return $this->respond($loan, 'Peminjaman berhasil disetujui dan stok alat diperbarui.');
    }

    public function reject(RejectLoanRequest $request, Loan $loan): JsonResponse
    {
        $this->transition($loan, 'pending', 'ditolak', fn (Loan $loan) => $loan->update([
            'status' => 'rejected',
            'approved_by' => $request->user()->id,
            'admin_note' => $request->validated('admin_note'),
        ]));

        return $this->respond($loan, 'Pengajuan peminjaman berhasil ditolak.');
    }

    public function returnItems(ReturnLoanRequest $request, Loan $loan): JsonResponse
    {
        $this->transition($loan, 'approved', 'dikembalikan', function (Loan $loan) use ($request) {
            $conditions = collect($request->validated('items'))->pluck('return_condition', 'item_id');

            foreach ($loan->items()->orderBy('item_id')->get() as $line) {
                $item = Item::withTrashed()->lockForUpdate()->findOrFail($line->item_id);
                $item->available_stock = min($item->total_stock, $item->available_stock + $line->quantity);
                $item->save();

                $line->update(['return_condition' => $conditions->get($line->item_id) ?: 'Baik dan lengkap']);
            }

            $loan->update([
                'status' => 'returned',
                'return_date' => $request->validated('return_date'),
                'admin_note' => $request->validated('admin_note') ?: $loan->admin_note,
            ]);
        });

        return $this->respond($loan, 'Pengembalian alat berhasil dicatat dan stok dikembalikan.');
    }

    public function destroy(Request $request, Loan $loan): JsonResponse
    {
        $this->ownerOrAdmin($request, $loan);

        DB::transaction(function () use ($loan) {
            $loan = Loan::lockForUpdate()->findOrFail($loan->id);
            abort_if($loan->status === 'approved', 422, 'Peminjaman aktif tidak dapat dihapus.');
            $loan->delete();
        });

        return $this->ok(null, 'Data peminjaman dihapus.');
    }

    private function ownerOrAdmin(Request $request, Loan $loan): void
    {
        abort_unless($request->user()->isAdmin() || $loan->user_id === $request->user()->id, 403, 'Tidak memiliki izin.');
    }

    /** Kunci baris peminjaman supaya status tidak diproses dua kali secara bersamaan. */
    private function transition(Loan $loan, string $from, string $verb, callable $action): void
    {
        DB::transaction(function () use ($loan, $from, $verb, $action) {
            $locked = Loan::lockForUpdate()->findOrFail($loan->id);
            $label = $from === 'pending' ? 'pengajuan pending' : 'peminjaman aktif';
            abort_if($locked->status !== $from, 422, "Hanya {$label} yang dapat {$verb}.");
            $action($locked);
        });

        $loan->refresh();
    }

    /** Harus dipanggil di dalam transaksi. Mengembalikan alat yang sudah terkunci, keyed by id. */
    private function checkStock(array $lines)
    {
        $items = Item::whereIn('id', array_column($lines, 'item_id'))
            ->orderBy('id')->lockForUpdate()->get()->keyBy('id');

        foreach ($lines as $line) {
            $item = $items->get($line['item_id']);

            $problem = match (true) {
                ! $item => 'Ada alat yang sudah tidak tersedia.',
                $item->condition === 'maintenance' => "{$item->name} sedang maintenance.",
                $item->available_stock < $line['quantity'] => "Stok {$item->name} tidak mencukupi.",
                default => null,
            };

            if ($problem) {
                throw ValidationException::withMessages(['items' => $problem]);
            }
        }

        return $items;
    }

    private function respond(Loan $loan, string $message, int $status = 200): JsonResponse
    {
        return $this->ok(new LoanResource($loan->load(self::RELATIONS)), $message, $status);
    }
}
