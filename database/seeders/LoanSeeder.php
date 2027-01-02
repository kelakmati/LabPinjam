<?php

namespace Database\Seeders;

use App\Models\Item;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Seeder;

class LoanSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'admin')->value('id');
        $budi = User::where('email', 'budi@mahasiswa.test')->value('id');
        $siti = User::where('email', 'siti@mahasiswa.test')->value('id');
        $item = Item::pluck('id', 'item_code');

        // Stok di ItemSeeder sudah memperhitungkan peminjaman yang berstatus approved.
        $loans = [
            [$budi, $admin, -1, 2, null, 'Presentasi tugas besar mata kuliah Pemrograman Web', 'approved', 'Harap kembalikan beserta tas dan kabel power.', ['ALT-001' => 1, 'ALT-002' => 2]],
            [$siti, null, 0, 3, null, 'Praktikum mandiri rangkaian sensor dan mikrokontroler', 'pending', null, ['ALT-006' => 2, 'ALT-004' => 1]],
            [$siti, $admin, -7, -4, -4, 'Uji coba server mini berbasis Raspberry Pi', 'returned', 'Dikembalikan lengkap dan tepat waktu.', ['ALT-007' => 1]],
        ];

        foreach ($loans as $i => [$user, $approver, $from, $due, $returned, $purpose, $status, $note, $lines]) {
            $loan = Loan::create([
                'loan_code' => sprintf('LP-%s-%03d', now()->format('Ym'), $i + 1),
                'user_id' => $user,
                'approved_by' => $approver,
                'borrow_date' => today()->addDays($from),
                'due_date' => today()->addDays($due),
                'return_date' => $returned === null ? null : today()->addDays($returned),
                'purpose' => $purpose,
                'status' => $status,
                'admin_note' => $note,
            ]);

            foreach ($lines as $code => $quantity) {
                $loan->items()->create([
                    'item_id' => $item[$code],
                    'quantity' => $quantity,
                    'return_condition' => $status === 'returned' ? 'Baik dan lengkap' : null,
                ]);
            }
        }
    }
}
