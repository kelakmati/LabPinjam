<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LaboratoryRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:30', Rule::unique('laboratories')->ignore($this->route('laboratory'))],
            'name' => ['required', 'string', 'max:100'],
            'location' => ['required', 'string', 'max:255'],
        ];
    }
}
