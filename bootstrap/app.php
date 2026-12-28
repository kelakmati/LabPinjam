<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        /*
        |----------------------------------------------------------------------
        | TODO [ANGGOTA 3] — Daftarkan Middleware Otorisasi Peran
        |----------------------------------------------------------------------
        | Setelah mengupload app/Http/Middleware/EnsureUserRole.php, daftarkan
        | alias middleware di sini:
        |
        |   $middleware->alias([
        |       'role' => \App\Http\Middleware\EnsureUserRole::class,
        |   ]);
        */
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        /*
        |----------------------------------------------------------------------
        | TODO [ANGGOTA 3 / ANGGOTA 4] — Handler Exception JSON untuk API
        |----------------------------------------------------------------------
        | Tambahkan custom render untuk request `api/*` agar AuthenticationException
        | (401), ValidationException (422), dan NotFoundHttpException (404)
        | mengembalikan format JSON konsisten:
        |   { "success": false, "message": "...", "errors": {...} }
        */
    })->create();
