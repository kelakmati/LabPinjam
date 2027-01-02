<?php

namespace Database\Seeders;

use App\Models\Laboratory;
use Illuminate\Database\Seeder;

class LaboratorySeeder extends Seeder
{
    public function run(): void
    {
        $labs = [
            ['LAB-KM', 'Lab Komputasi & Multimedia', 'Gedung Teknik Lantai 2, Ruang 201'],
            ['LAB-EL', 'Lab Elektronika Dasar', 'Gedung Teknik Lantai 2, Ruang 205'],
            ['LAB-JK', 'Lab Jaringan Komputer', 'Gedung Teknik Lantai 3, Ruang 302'],
        ];

        foreach ($labs as [$code, $name, $location]) {
            Laboratory::create(compact('code', 'name', 'location'));
        }
    }
}
