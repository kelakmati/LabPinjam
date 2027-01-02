<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['Admin LabPinjam', 'admin@labpinjam.test', '199001012020011001', '081234567890', 'admin'],
            ['Budi Santoso', 'budi@mahasiswa.test', '2410511001', '081298765432', 'mahasiswa'],
            ['Siti Rahma', 'siti@mahasiswa.test', '2410511002', '081355667788', 'mahasiswa'],
        ];

        foreach ($users as [$name, $email, $nim, $phone, $role]) {
            User::forceCreate(['name' => $name, 'email' => $email, 'password' => 'password', 'nim_nip' => $nim, 'phone' => $phone, 'role' => $role]);
        }
    }
}
