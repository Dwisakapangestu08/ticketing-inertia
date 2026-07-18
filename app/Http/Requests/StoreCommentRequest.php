<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('comment', $this->route('ticket')) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'min:2', 'max:5000'],
            'is_internal' => ['boolean'],
        ];
    }

    /**
     * Only staff may post internal notes; force customers to public replies
     * regardless of what the payload claims.
     */
    protected function prepareForValidation(): void
    {
        if (! $this->user()?->isStaff()) {
            $this->merge(['is_internal' => false]);
        }
    }
}
