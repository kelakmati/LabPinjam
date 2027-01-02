<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Item;
use App\Models\Laboratory;
use Illuminate\Database\Seeder;

class ItemSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::orderBy('id')->pluck('id');
        $labs = Laboratory::orderBy('id')->pluck('id');

        // [kategori ke-, lab ke-, kode, nama, deskripsi, total, tersedia, kondisi]
        $items = [
            [1, 1, 'ALT-001', 'Proyektor Epson EB-X500', 'Proyektor XGA 3600 lumens lengkap dengan tas dan kabel power.', 6, 5, 'baik'],
            [2, 1, 'ALT-002', 'Kabel HDMI 5 Meter', 'Kabel HDMI 2.0 braided mendukung resolusi 4K.', 15, 13, 'baik'],
            [2, 1, 'ALT-003', 'Adapter USB Type-C to HDMI', 'Konverter display untuk laptop tanpa port HDMI.', 10, 10, 'baik'],
            [3, 2, 'ALT-004', 'Osiloskop Digital Rigol DS1054Z', 'Osiloskop 4 channel 50MHz beserta 4 probe standar.', 4, 4, 'baik'],
            [3, 2, 'ALT-005', 'Multimeter Digital Fluke 115', 'True RMS digital multimeter untuk pengukuran tegangan dan arus.', 8, 8, 'baik'],
            [4, 2, 'ALT-006', 'Arduino Uno R3 Starter Kit', 'Board Arduino Uno R3, breadboard, kabel jumper, LED, dan sensor dasar.', 12, 12, 'baik'],
            [4, 1, 'ALT-007', 'Raspberry Pi 4 Model B 4GB', 'SBC lengkap dengan adaptor daya USB-C dan case pendingin.', 5, 5, 'baik'],
            [5, 3, 'ALT-008', 'Router MikroTik RB750Gr3', 'Router Gigabit 5 port untuk praktikum routing dan firewall.', 8, 8, 'baik'],
            [5, 3, 'ALT-009', 'Crimping Tool RJ45 & LAN Tester', 'Set alat crimping kabel UTP beserta LAN tester.', 10, 10, 'rusak_ringan'],
            [3, 2, 'ALT-010', 'DC Power Supply 30V 5A', 'Bench power supply sedang dalam proses kalibrasi rutin.', 3, 0, 'maintenance'],
        ];

        foreach ($items as [$category, $lab, $code, $name, $description, $total, $available, $condition]) {
            Item::create([
                'category_id' => $categories[$category - 1],
                'laboratory_id' => $labs[$lab - 1],
                'item_code' => $code,
                'name' => $name,
                'description' => $description,
                'total_stock' => $total,
                'available_stock' => $available,
                'condition' => $condition,
            ]);
        }
    }
}
