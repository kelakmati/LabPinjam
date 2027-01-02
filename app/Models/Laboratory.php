<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Laboratory extends Model
{
    protected $fillable = ['code', 'name', 'location'];

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }
}
