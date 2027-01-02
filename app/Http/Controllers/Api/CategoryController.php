<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Category::withCount('items')
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(fn ($w) => $w->where('name', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")))
            ->orderBy('name');

        return $this->listing($request, $query, CategoryResource::class, 'Daftar kategori berhasil diambil.');
    }

    public function show(Category $category): JsonResponse
    {
        return $this->ok(new CategoryResource($category->loadCount('items')), 'Detail kategori berhasil diambil.');
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = Category::create([...$request->validated(), 'slug' => Str::slug($request->validated('name'))]);

        return $this->ok(new CategoryResource($category->loadCount('items')), 'Kategori berhasil ditambahkan.', 201);
    }

    public function update(CategoryRequest $request, Category $category): JsonResponse
    {
        $category->update([...$request->validated(), 'slug' => Str::slug($request->validated('name'))]);

        return $this->ok(new CategoryResource($category->loadCount('items')), 'Kategori berhasil diperbarui.');
    }

    public function destroy(Category $category): JsonResponse
    {
        // Alat yang sudah di-soft delete masih menyimpan relasi untuk riwayat.
        abort_if($category->items()->withTrashed()->exists(), 422, 'Kategori tidak dapat dihapus karena masih dipakai data alat (termasuk riwayat).');

        $category->delete();

        return $this->ok(null, 'Kategori berhasil dihapus.');
    }
}
