<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
|--------------------------------------------------------------------------
| TODO [ANGGOTA 3] — Migration Database MySQL
|--------------------------------------------------------------------------
| 1. Sesuaikan tabel `users` di file ini dengan menambah kolom:
|    - `nim_nip` (string 30, nullable, unique)
|    - `phone`   (string 20, nullable)
|    - `role`    (enum: 'admin', 'mahasiswa', default 'mahasiswa')
| 2. Upload file migration lainnya di folder `database/migrations/`:
|    - create_categories_table.php
|    - create_laboratories_table.php
|    - create_items_table.php
|    - create_loans_table.php
|    - create_loan_items_table.php
|    - create_personal_access_tokens_table.php (via `php artisan install:api` / publish Sanctum)
*/

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
