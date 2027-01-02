<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ItemRequest;
use App\Http\Resources\ItemResource;
use App\Models\Item;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ItemController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Item::with(['category', 'laboratory'])
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(fn ($w) => $w
                ->where('name', 'like', "%{$search}%")
                ->orWhere('item_code', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")))
            ->when($request->integer('category_id'), fn ($q, $id) => $q->where('category_id', $id))
            ->when($request->integer('laboratory_id'), fn ($q, $id) => $q->where('laboratory_id', $id))
            ->when($request->string('condition')->toString(), fn ($q, $value) => $q->where('condition', $value))
            ->when($request->boolean('available_only'), fn ($q) => $q->available())
            ->orderBy('item_code');

        return $this->listing($request, $query, ItemResource::class, 'Daftar alat berhasil diambil.');
    }

    public function show(Item $item): JsonResponse
    {
        return $this->respond($item, 'Detail alat berhasil diambil.');
    }

    public function store(ItemRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['available_stock'] ??= $data['total_stock'];

        return $this->respond(Item::create($data), 'Data alat berhasil ditambahkan.', 201);
    }

    public function update(ItemRequest $request, Item $item): JsonResponse
    {
        DB::transaction(function () use ($request, $item) {
            $item = Item::lockForUpdate()->findOrFail($item->id);
            $data = $request->validated();
            $data['available_stock'] ??= $item->available_stock;

            // Unit yang sedang dipinjam tidak boleh ikut dihitung sebagai tersedia.
            $max = $data['total_stock'] - $item->borrowedQuantity();

            if ($data['available_stock'] > $max) {
                throw ValidationException::withMessages([
                    'available_stock' => 'Maksimal '.max($max, 0).' unit karena sebagian sedang dipinjam.',
                ]);
            }

            $item->update($data);
        });

        return $this->respond($item->refresh(), 'Data alat berhasil diperbarui.');
    }

    public function destroy(Item $item): JsonResponse
    {
        abort_if(
            $item->loanItems()->whereHas('loan', fn ($q) => $q->whereIn('status', ['pending', 'approved']))->exists(),
            422,
            'Alat tidak dapat dihapus karena masih terkait peminjaman aktif.'
        );

        $item->delete();

        return $this->ok(null, 'Alat berhasil dihapus.');
    }

    private function respond(Item $item, string $message, int $status = 200): JsonResponse
    {
        return $this->ok(new ItemResource($item->load(['category', 'laboratory'])), $message, $status);
    }
}
