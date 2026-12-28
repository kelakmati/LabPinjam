<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/*
|--------------------------------------------------------------------------
| TODO [ANGGOTA 3] — Model User & Relasi Eloquent
|--------------------------------------------------------------------------
| 1. Aktifkan Laravel Sanctum trait: `use Laravel\Sanctum\HasApiTokens;`
| 2. Tambahkan kolom `nim_nip`, `phone`, `role` pada `$fillable`.
| 3. Tambahkan relasi:
|    - `loans()`          -> hasMany(Loan::class, 'user_id')
|    - `processedLoans()` -> hasMany(Loan::class, 'approved_by')
| 4. Upload model domain lainnya di folder `app/Models/`:
|    - Category.php
|    - Laboratory.php
|    - Item.php
|    - Loan.php
|    - LoanItem.php
*/

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
