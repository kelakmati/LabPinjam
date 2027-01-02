<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LaboratoryRequest;
use App\Http\Resources\LaboratoryResource;
use App\Models\Laboratory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LaboratoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Laboratory::withCount('items')
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(fn ($w) => $w->where('name', 'like', "%{$search}%")
                ->orWhere('code', 'like', "%{$search}%")
                ->orWhere('location', 'like', "%{$search}%")))
            ->orderBy('name');

        return $this->listing($request, $query, LaboratoryResource::class, 'Daftar laboratorium berhasil diambil.');
    }

    public function show(Laboratory $laboratory): JsonResponse
    {
        return $this->ok(new LaboratoryResource($laboratory->loadCount('items')), 'Detail laboratorium berhasil diambil.');
    }

    public function store(LaboratoryRequest $request): JsonResponse
    {
        $laboratory = Laboratory::create($request->validated());

        return $this->ok(new LaboratoryResource($laboratory->loadCount('items')), 'Laboratorium berhasil ditambahkan.', 201);
    }

    public function update(LaboratoryRequest $request, Laboratory $laboratory): JsonResponse
    {
        $laboratory->update($request->validated());

        return $this->ok(new LaboratoryResource($laboratory->loadCount('items')), 'Laboratorium berhasil diperbarui.');
    }

    public function destroy(Laboratory $laboratory): JsonResponse
    {
        // Alat yang sudah di-soft delete masih menyimpan relasi untuk riwayat.
        abort_if($laboratory->items()->withTrashed()->exists(), 422, 'Laboratorium tidak dapat dihapus karena masih dipakai data alat (termasuk riwayat).');

        $laboratory->delete();

        return $this->ok(null, 'Laboratorium berhasil dihapus.');
    }
}
