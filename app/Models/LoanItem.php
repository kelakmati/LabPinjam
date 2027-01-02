<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoanItem extends Model
{
    protected $fillable = ['loan_id', 'item_id', 'quantity', 'return_condition'];

    protected function casts(): array
    {
        return ['item_id' => 'integer', 'quantity' => 'integer'];
    }

    public function loan(): BelongsTo
    {
        return $this->belongsTo(Loan::class);
    }

    public function item(): BelongsTo
    {
        // Riwayat peminjaman tetap menampilkan alat yang sudah dihapus.
        return $this->belongsTo(Item::class)->withTrashed();
    }
}
