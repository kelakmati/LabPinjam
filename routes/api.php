<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\LaboratoryController;
use App\Http\Controllers\Api\LoanController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::get('dashboard', DashboardController::class);

    Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
    Route::apiResource('laboratories', LaboratoryController::class)->only(['index', 'show']);
    Route::apiResource('items', ItemController::class)->only(['index', 'show']);

    Route::apiResource('loans', LoanController::class);
    Route::patch('loans/{loan}/cancel', [LoanController::class, 'cancel']);

    Route::middleware('role:admin')->group(function () {
        Route::apiResource('categories', CategoryController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('laboratories', LaboratoryController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('items', ItemController::class)->only(['store', 'update', 'destroy']);

        Route::patch('loans/{loan}/approve', [LoanController::class, 'approve']);
        Route::patch('loans/{loan}/reject', [LoanController::class, 'reject']);
        Route::patch('loans/{loan}/return', [LoanController::class, 'returnItems']);
    });
});
