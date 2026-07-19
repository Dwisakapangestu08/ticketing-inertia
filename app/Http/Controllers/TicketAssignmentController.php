<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\AssignTicket;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Single-action controller for (re)assigning a ticket. Accepts a concrete
 * assignee_id, null (unassign) — the front-end passes the current user's id for
 * "assign to me".
 */
class TicketAssignmentController extends Controller
{
    public function __invoke(Request $request, Ticket $ticket, AssignTicket $action): RedirectResponse
    {
        $this->authorize('reassign', $ticket);

        $validated = $request->validate([
            'assignee_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
        ]);

        $action->handle($ticket, $validated['assignee_id'] ?? null);

        return back()->with('success', 'Assignee updated.');
    }
}
