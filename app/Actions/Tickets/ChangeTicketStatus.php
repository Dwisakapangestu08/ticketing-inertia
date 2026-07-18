<?php

namespace App\Actions\Tickets;

use App\Enums\TicketStatus;
use App\Models\Ticket;

final class ChangeTicketStatus
{
    public function handle(Ticket $ticket, TicketStatus $status): Ticket
    {
        $ticket->status = $status;

        // Same SLA side effect as a full update: stamp/clear resolved_at.
        if ($status->isTerminal() && $ticket->resolved_at === null) {
            $ticket->resolved_at = now();
        } elseif (! $status->isTerminal()) {
            $ticket->resolved_at = null;
        }

        $ticket->last_activity_at = now();
        $ticket->save();

        return $ticket;
    }
}
