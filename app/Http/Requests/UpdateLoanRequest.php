<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLoanRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'borrow_date' => ['required', 'date_format:Y-m-d'],
            'due_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:borrow_date'],
            'purpose' => ['required', 'string', 'max:1000'],
            'items' => ['sometimes', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'integer', 'distinct', Rule::exists('items', 'id')->withoutTrashed()],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'items.*.item_id.distinct' => 'Alat yang sama tidak boleh dipilih lebih dari sekali.',
            'items.*.quantity.min' => 'Jumlah pinjam minimal 1.',
            'due_date.after_or_equal' => 'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
        ];
    }

    // Form frontend hanya punya satu tempat pesan untuk daftar alat (`items`).
    protected function failedValidation(Validator $validator): void
    {
        foreach ($validator->errors()->get('items.*') as $messages) {
            $validator->errors()->add('items', $messages[0]);
            break;
        }

        parent::failedValidation($validator);
    }
}
