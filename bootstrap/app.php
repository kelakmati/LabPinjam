<?php

use App\Http\Middleware\EnsureUserRole;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias(['role' => EnsureUserRole::class]);
        // API memakai Bearer Token, jadi tidak ada redirect ke halaman login.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*'));

        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            [$status, $message, $errors, $headers] = match (true) {
                $e instanceof ValidationException => [422, 'Validasi gagal.', $e->errors(), []],
                $e instanceof AuthenticationException => [401, 'Anda belum terautentikasi.', [], []],
                $e instanceof HttpExceptionInterface => [
                    $e->getStatusCode(),
                    match ($e->getStatusCode()) {
                        404 => 'Data tidak ditemukan.',
                        405 => 'Metode tidak diizinkan.',
                        429 => 'Terlalu banyak percobaan. Coba lagi sebentar.',
                        default => $e->getMessage(),
                    },
                    [],
                    $e->getHeaders(),
                ],
                default => [500, 'Terjadi kesalahan pada server.', [], []],
            };

            return response()->json(
                ['success' => false, 'message' => $message, 'errors' => (object) $errors],
                $status,
                $headers,
            );
        });
    })->create();
