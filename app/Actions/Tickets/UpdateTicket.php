<?php

namespace App\Actions\Tickets;

use App\Enums\TicketStatus;
use App\Models\Ticket;
use Illuminate\Support\Facades\DB;

final class UpdateTicket
{
    /**
     * @param  array{subject:string, body:string, category_id:int, assignee_id?:int|null, priority:string, status:string, tags?:array<int,int>}  $data
     */
    public function handle(Ticket $ticket, array $data): Ticket
    {
        return DB::transaction(function () use ($ticket, $data): Ticket {
            $status = TicketStatus::from($data['status']);

            $ticket->fill([
                'subject' => $data['subject'],
                'body' => $data['body'],
                'category_id' => $data['category_id'],
                'assignee_id' => $data['assignee_id'] ?? null,
                'priority' => $data['priority'],
                'status' => $status,
            ]);

            // Maintain the SLA timestamp as a side effect of the transition
            // rather than trusting the client to send it.
            if ($status->isTerminal() && $ticket->resolved_at === null) {
                $ticket->resolved_at = now();
            } elseif (! $status->isTerminal()) {
                $ticket->resolved_at = null;
            }

            $ticket->last_activity_at = now();
            $ticket->save();

            // sync() diffs the pivot in a single pair of queries.
            $ticket->tags()->sync($data['tags'] ?? []);

            return $ticket;
        });
    }
}
