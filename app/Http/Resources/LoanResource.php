<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LoanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'loan_code' => $this->loan_code,
            'user_id' => $this->user_id,
            'approved_by' => $this->approved_by,
            'borrow_date' => $this->borrow_date->format('Y-m-d'),
            'due_date' => $this->due_date->format('Y-m-d'),
            'return_date' => $this->return_date?->format('Y-m-d'),
            'purpose' => $this->purpose,
            'status' => $this->status,
            'admin_note' => $this->admin_note,
            'is_overdue' => $this->isOverdue(),
            'user' => new UserResource($this->whenLoaded('user')),
            'approver' => new UserResource($this->whenLoaded('approver')),
            'items' => LoanItemResource::collection($this->whenLoaded('items')),
            'total_quantity' => (int) $this->items->sum('quantity'),
        ];
    }
}
