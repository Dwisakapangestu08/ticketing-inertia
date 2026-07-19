<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    /**
     * Admins bypass every check. Returning null lets the other methods run for
     * non-admins.
     */
    public function before(User $user): ?bool
    {
        return $user->role === UserRole::Admin ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return $user->isStaff() || $ticket->requester_id === $user->id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Only staff can change a ticket's workflow fields (status, assignee, ...).
     */
    public function update(User $user, Ticket $ticket): bool
    {
        return $user->isStaff();
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        // `before()` already granted admins; agents/customers cannot delete.
        return false;
    }

    /**
     * Staff can always reply; a customer may only reply to their own ticket
     * (and never posts internal notes — enforced in the form request).
     */
    public function comment(User $user, Ticket $ticket): bool
    {
        return $user->isStaff() || $ticket->requester_id === $user->id;
    }

    public function reassign(User $user, Ticket $ticket): bool
    {
        return (!$ticket->status->isTerminal() && $user->role === UserRole::Agent) && (is_null($ticket->assignee_id) || $ticket->assignee_id === $user->id);
    }
}
