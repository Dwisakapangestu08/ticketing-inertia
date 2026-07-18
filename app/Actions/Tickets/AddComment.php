<?php

namespace App\Actions\Tickets;

use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class AddComment
{
    /**
     * @param  array{body:string, is_internal?:bool}  $data
     */
    public function handle(Ticket $ticket, User $author, array $data): Comment
    {
        return DB::transaction(function () use ($ticket, $author, $data): Comment {
            // make() sets ticket_id via the relationship; associate() sets the
            // author FK (user_id) without needing it to be mass-assignable.
            $comment = $ticket->comments()->make([
                'body' => $data['body'],
                'is_internal' => $data['is_internal'] ?? false,
            ]);
            $comment->author()->associate($author);
            $comment->save();

            // Record the first agent response for SLA reporting and bump the
            // activity timestamp so the ticket rises in the queue.
            if ($author->isStaff() && $ticket->first_responded_at === null && ! $comment->is_internal) {
                $ticket->first_responded_at = now();
            }

            $ticket->last_activity_at = now();
            $ticket->save();

            return $comment;
        });
    }
}
