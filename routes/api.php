<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| TODO [ANGGOTA 4] — RESTful API Routes (Prefix: /api)
|--------------------------------------------------------------------------
| Repo ini saat ini hanya berisi FRONTEND (Anggota 1 & Anggota 2) dengan
| mode preview di `public/js/api.js` (`USE_MOCK_MODE = true`).
|
| Setelah ANGGOTA 3 menyelesaikan Migration, Model, Seeder, Sanctum, dan
| Middleware `role`, silakan ANGGOTA 4 mengupload:
|   - app/Http/Controllers/Api/  (Auth, Dashboard, Category, Laboratory, Item, Loan)
|   - app/Http/Requests/         (Form Request Validation)
|   - app/Http/Resources/        (JSON API Resource)
|
| Lalu daftarkan endpoint berikut di file ini (lihat kontrak lengkap di README.md):
|   - Publik:
|       POST   /api/auth/register
|       POST   /api/auth/login
|   - Auth (`auth:sanctum`):
|       POST   /api/auth/logout
|       GET    /api/auth/me
|       GET    /api/dashboard
|       GET    /api/categories,        /api/categories/{id}
|       GET    /api/laboratories,      /api/laboratories/{id}
|       GET    /api/items,             /api/items/{id}
|       GET    /api/loans,             /api/loans/{id}
|       POST   /api/loans
|       PATCH  /api/loans/{id},      /api/loans/{id}/cancel
|       DELETE /api/loans/{id}
|   - Admin (`auth:sanctum` + `role:admin`):
|       POST/PUT/DELETE /api/categories, /api/laboratories, /api/items
|       PATCH  /api/loans/{id}/approve
|       PATCH  /api/loans/{id}/reject
|       PATCH  /api/loans/{id}/return
|
| Setelah backend aktif, ubah `USE_MOCK_MODE = false` di `public/js/api.js`.
*/

Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'Frontend LabPinjam aktif (Anggota 1 & 2). Endpoint backend API menunggu upload Anggota 3 & 4.',
        'data' => [
            'status' => 'frontend_only',
        ],
    ]);
});
