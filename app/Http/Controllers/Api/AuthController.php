<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        // Role tidak diambil dari request: kolomnya default `mahasiswa`.
        $user = User::create($request->validated())->refresh();

        return $this->session($user, 'Registrasi berhasil.', 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        abort_unless($user && Hash::check($request->validated('password'), $user->password), 401, 'Email atau password salah.');

        return $this->session($user, 'Login berhasil.');
    }

    public function me(Request $request): JsonResponse
    {
        return $this->ok(new UserResource($request->user()), 'Profil pengguna berhasil diambil.');
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return $this->ok(null, 'Logout berhasil.');
    }

    private function session(User $user, string $message, int $status = 200): JsonResponse
    {
        return $this->ok([
            'token' => $user->createToken('web')->plainTextToken,
            'user' => new UserResource($user),
        ], $message, $status);
    }
}
