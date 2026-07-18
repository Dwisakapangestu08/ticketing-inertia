<?php

namespace App\Http\Resources;

use App\Models\Ticket;
use App\Queries\TicketIndexQuery;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Lean projection of a ticket for the queue/table rows.
 *
 * Deliberately excludes `body` and the comment thread — the list only needs
 * enough to render a row. Pair this with the trimmed select + eager loads in
 * {@see TicketIndexQuery}.
 *
 * @mixin Ticket
 */
class TicketListResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'subject' => $this->subject,
            // Enum -> {value,label,color} so the UI renders a badge with no
            // duplicated business logic.
            'status' => $this->status->toArray(),
            'priority' => $this->priority->toArray(),
            'comments_count' => $this->comments_count ?? 0,
            'last_activity_at' => $this->last_activity_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'assignee' => new UserResource($this->whenLoaded('assignee')),
            'requester' => new UserResource($this->whenLoaded('requester')),
        ];
    }
}
