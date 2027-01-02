<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ItemRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'laboratory_id' => ['required', 'integer', 'exists:laboratories,id'],
            'item_code' => ['required', 'string', 'max:30', Rule::unique('items')->ignore($this->route('item'))],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:1000'],
            'total_stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'available_stock' => ['nullable', 'integer', 'min:0', 'lte:total_stock'],
            'condition' => ['required', Rule::in(['baik', 'rusak_ringan', 'maintenance'])],
        ];
    }
}
