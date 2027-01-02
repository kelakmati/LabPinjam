<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id', 'laboratory_id', 'item_code', 'name', 'description',
        'total_stock', 'available_stock', 'condition',
    ];

    protected function casts(): array
    {
        return [
            'category_id' => 'integer',
            'laboratory_id' => 'integer',
            'total_stock' => 'integer',
            'available_stock' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function laboratory(): BelongsTo
    {
        return $this->belongsTo(Laboratory::class);
    }

    public function loanItems(): HasMany
    {
        return $this->hasMany(LoanItem::class);
    }

    public function scopeAvailable(Builder $query): void
    {
        $query->where('available_stock', '>', 0)->where('condition', '!=', 'maintenance');
    }

    /** Jumlah unit yang sedang dipinjam (peminjaman berstatus approved). */
    public function borrowedQuantity(): int
    {
        return (int) $this->loanItems()
            ->whereHas('loan', fn (Builder $q) => $q->where('status', 'approved'))
            ->sum('quantity');
    }
}
