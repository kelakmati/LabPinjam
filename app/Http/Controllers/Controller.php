<?php

namespace App\Http\Controllers;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function ok(mixed $data, string $message, int $status = 200, array $extra = []): JsonResponse
    {
        return response()->json(['success' => true, 'message' => $message, 'data' => $data, ...$extra], $status);
    }

    /** Daftar dengan pagination; `all=1` mengembalikan semua data tanpa meta. */
    protected function listing(Request $request, Builder $query, string $resource, string $message): JsonResponse
    {
        if ($request->boolean('all')) {
            return $this->ok($resource::collection($query->get()), $message);
        }

        $page = $query->paginate(min(max($request->integer('per_page', 10), 1), 100));

        return $this->ok($resource::collection($page->items()), $message, extra: ['meta' => [
            'current_page' => $page->currentPage(),
            'last_page' => $page->lastPage(),
            'per_page' => $page->perPage(),
            'total' => $page->total(),
        ]]);
    }
}
