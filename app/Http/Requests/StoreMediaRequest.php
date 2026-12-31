<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255', 'unique:media,title'],
            'type' => ['required', Rule::in(['anime', 'drama', 'manga'])],
            'genres' => ['required', 'array', 'min:1'],
            'genres.*' => ['required', 'string', 'max:100'],
            'score' => ['nullable', 'numeric', 'min:0', 'max:10'],
            'episodes' => ['nullable', 'integer', 'min:1', 'required_if:type,anime'],
            'premiered' => ['nullable', 'string', 'max:100', 'required_if:type,drama'],
            'chapters' => ['nullable', 'integer', 'min:1', 'required_if:type,manga'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
