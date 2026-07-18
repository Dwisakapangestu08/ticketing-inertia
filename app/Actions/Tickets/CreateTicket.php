<?php

namespace App\Actions\Tickets;

use App\Enums\TicketStatus;
use App\Models\Ticket;
use Illuminate\Support\Facades\DB;

/**
 * Creates a ticket and attaches its tags atomically.
 *
 * Actions keep multi-step write logic (insert + pivot sync + side effects) in
 * one testable place, out of the controller.
 */
final class CreateTicket
{
    /**
     * @param  array{subject:string, body:string, category_id:int, requester_id:int, assignee_id?:int|null, priority:string, tags?:array<int,int>}  $data
     */
    public function handle(array $data): Ticket
    {
        return DB::transaction(function () use ($data): Ticket {
            $ticket = Ticket::create([
                'subject' => $data['subject'],
                'body' => $data['body'],
                'category_id' => $data['category_id'],
                'requester_id' => $data['requester_id'],
                'assignee_id' => $data['assignee_id'] ?? null,
                'priority' => $data['priority'],
                'status' => TicketStatus::Open,
            ]);

            if (! empty($data['tags'])) {
                $ticket->tags()->attach($data['tags']);
            }

            return $ticket;
        });
    }
}
