<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LoanResource;
use App\Models\Category;
use App\Models\Item;
use App\Models\Laboratory;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        $loans = fn () => Loan::query()->when(! $user->isAdmin(), fn ($q) => $q->where('user_id', $user->id));

        $counts = [
            'pending_loans' => $loans()->where('status', 'pending')->count(),
            'active_loans' => $loans()->where('status', 'approved')->count(),
            'overdue_loans' => $loans()->overdue()->count(),
            'returned_loans' => $loans()->where('status', 'returned')->count(),
        ];

        $summary = $user->isAdmin()
            ? [
                'total_items' => Item::count(),
                'available_items' => Item::available()->count(),
                'total_categories' => Category::count(),
                'total_laboratories' => Laboratory::count(),
                ...$counts,
            ]
            : [
                'available_items' => Item::available()->count(),
                'total_loans' => $loans()->count(),
                ...$counts,
            ];

        $recent = $loans()->with(['user', 'approver', 'items.item'])->latest('id')->limit(5)->get();

        return $this->ok([
            'role' => $user->role,
            'summary' => $summary,
            'recent_loans' => LoanResource::collection($recent),
        ], 'Data dashboard berhasil diambil.');
    }
}
