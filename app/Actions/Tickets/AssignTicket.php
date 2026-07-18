<?php

namespace App\Actions\Tickets;

use App\Models\Ticket;

final class AssignTicket
{
    public function handle(Ticket $ticket, ?int $assigneeId): Ticket
    {
        $ticket->assignee_id = $assigneeId;
        $ticket->last_activity_at = now();
        $ticket->save();

        return $ticket;
    }
}
