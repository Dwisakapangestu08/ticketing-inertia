<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\AddComment;
use App\Http\Requests\StoreCommentRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;

class CommentController extends Controller
{
    /**
     * Post a reply (or internal note) to a ticket. Authorization + the
     * staff-only internal-note rule live in StoreCommentRequest.
     */
    public function store(StoreCommentRequest $request, Ticket $ticket, AddComment $action): RedirectResponse
    {
        $action->handle($ticket, $request->user(), $request->validated());

        return redirect()
            ->route('tickets.show', $ticket)
            ->with('success', 'Reply posted.');
    }
}
