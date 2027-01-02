<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReturnLoanRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'return_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
            'items' => ['nullable', 'array'],
            'items.*.item_id' => ['required', 'integer'],
            'items.*.return_condition' => ['nullable', 'string', 'max:255'],
        ];
    }
}
