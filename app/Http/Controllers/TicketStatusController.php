<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\ChangeTicketStatus;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Single-action controller for the quick "change status" control on the ticket
 * detail page. A focused endpoint keeps the intent obvious and the payload tiny.
 */
class TicketStatusController extends Controller
{
    public function __invoke(Request $request, Ticket $ticket, ChangeTicketStatus $action): RedirectResponse
    {
        $this->authorize('update', $ticket);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(TicketStatus::class)],
        ]);

        $action->handle($ticket, TicketStatus::from($validated['status']));

        return back()->with('success', 'Status updated.');
    }
}
