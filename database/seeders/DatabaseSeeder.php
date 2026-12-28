<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/*
|--------------------------------------------------------------------------
| TODO [ANGGOTA 3] — Seeder Data Awal
|--------------------------------------------------------------------------
| Upload file seeder di folder `database/seeders/`:
|   - UserSeeder.php       (akun admin + mahasiswa demo)
|   - CategorySeeder.php
|   - LaboratorySeeder.php
|   - ItemSeeder.php
|   - LoanSeeder.php
| Lalu panggil semuanya di dalam method `run()` di bawah menggunakan `$this->call([...])`.
*/

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // $this->call([
        //     UserSeeder::class,
        //     CategorySeeder::class,
        //     LaboratorySeeder::class,
        //     ItemSeeder::class,
        //     LoanSeeder::class,
        // ]);
    }
}
