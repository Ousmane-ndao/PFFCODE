<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize()
    {
        // adjust authorization logic if needed
        return auth()->check();
    }

    public function rules()
    {
        return [
            'total' => ['required','numeric','min:0'],
            'metadata' => ['nullable','array'],
            'status' => ['nullable','string'],
        ];
    }
}
