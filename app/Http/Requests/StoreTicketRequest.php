<?php

namespace App\Http\Requests;

use App\Enums\TicketPriority;
use App\Enums\TicketSource;
use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Ticket::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'subject' => ['required', 'string', 'min:5', 'max:160'],
            'body' => ['required', 'string', 'min:10', 'max:5000'],
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')],
            'requester_id' => ['required', 'integer', Rule::exists('users', 'id')],
            'assignee_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            'tags' => ['array'],
            'tags.*' => ['integer', Rule::exists('tags', 'id')],
            'source' => ['required', Rule::enum(TicketSource::class)],
        ];
    }
}
