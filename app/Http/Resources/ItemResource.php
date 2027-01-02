<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'laboratory_id' => $this->laboratory_id,
            'item_code' => $this->item_code,
            'name' => $this->name,
            'description' => $this->description,
            'total_stock' => $this->total_stock,
            'available_stock' => $this->available_stock,
            'condition' => $this->condition,
            'borrowed_stock' => max(0, $this->total_stock - $this->available_stock),
            'is_available' => $this->available_stock > 0 && $this->condition !== 'maintenance',
            'category' => new CategoryResource($this->whenLoaded('category')),
            'laboratory' => new LaboratoryResource($this->whenLoaded('laboratory')),
        ];
    }
}
