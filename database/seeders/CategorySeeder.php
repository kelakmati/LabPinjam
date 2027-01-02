<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Proyektor & Display' => 'Perangkat presentasi seperti proyektor, layar portable, dan monitor uji.',
            'Kabel & Konektor' => 'Kabel HDMI, VGA, LAN, adapter Type-C, dan konverter sinyal.',
            'Alat Ukur & Elektronika' => 'Osiloskop, multimeter digital, power supply, dan function generator.',
            'Kit Praktikum' => 'Modul mikrokontroler Arduino, Raspberry Pi, sensor kit, dan breadboard.',
            'Perangkat Jaringan' => 'Router, switch manageable, access point, dan crimping tool.',
        ];

        foreach ($categories as $name => $description) {
            Category::create(['name' => $name, 'slug' => Str::slug($name), 'description' => $description]);
        }
    }
}
