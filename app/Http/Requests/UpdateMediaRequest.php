<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $mediaId = $this->route('medium')?->id;

        return [
            'title' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('media', 'title')->ignore($mediaId)],
            'type' => ['sometimes', 'required', Rule::in(['anime', 'drama', 'manga'])],
            'genres' => ['sometimes', 'required', 'array', 'min:1'],
            'genres.*' => ['required', 'string', 'max:100'],
            'score' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:10'],
            'episodes' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'premiered' => ['sometimes', 'nullable', 'string', 'max:100'],
            'chapters' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'cover' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
