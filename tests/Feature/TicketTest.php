<?php

use App\Enums\TicketStatus;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Ticket;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

/**
 * Small builders to keep each test focused on the behaviour under test.
 */
function agent(): User
{
    return User::factory()->agent()->create();
}

function customer(): User
{
    return User::factory()->customer()->create();
}

it('lists tickets on the queue with the lean list resource', function () {
    Ticket::factory()->count(3)->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
    ]);

    actingAs(agent())
        ->get(route('tickets.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/index')
            ->has('tickets.data', 3)
            ->has('tickets.data.0', fn (Assert $row) => $row
                ->has('reference')
                ->has('status.label')       // enum serialised to {value,label,color}
                ->has('priority.color')
                ->etc()
            )
            ->has('filterOptions')
        );
});

it('filters the queue by status', function () {
    $category = Category::factory()->create();
    Ticket::factory()->count(2)->recycle($category)->create([
        'requester_id' => customer()->id,
        'status' => TicketStatus::Open,
    ]);
    Ticket::factory()->recycle($category)->create([
        'requester_id' => customer()->id,
        'status' => TicketStatus::Closed,
    ]);

    actingAs(agent())
        ->get(route('tickets.index', ['status' => 'open']))
        ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 2));
});

it('creates a ticket and attaches tags', function () {
    $category = Category::factory()->create();
    $tags = Tag::factory()->count(2)->create();
    $requester = customer();

    actingAs(agent())
        ->post(route('tickets.store'), [
            'subject' => 'Cannot log in to the mobile app',
            'body' => 'Every login attempt returns a 500 error since this morning.',
            'category_id' => $category->id,
            'requester_id' => $requester->id,
            'priority' => 'high',
            'tags' => $tags->pluck('id')->all(),
        ])
        ->assertRedirect();

    $ticket = Ticket::first();
    expect($ticket->subject)->toBe('Cannot log in to the mobile app')
        ->and($ticket->reference)->toStartWith('TKT-')
        ->and($ticket->priority_weight)->toBe(30) // high
        ->and($ticket->status)->toBe(TicketStatus::Open)
        ->and($ticket->tags)->toHaveCount(2);
});

it('validates the ticket payload', function () {
    actingAs(agent())
        ->post(route('tickets.store'), ['subject' => 'no'])
        ->assertSessionHasErrors(['subject', 'body', 'category_id', 'requester_id', 'priority']);
});

it('stamps resolved_at when a ticket is moved to a terminal status', function () {
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
        'status' => TicketStatus::Open,
        'resolved_at' => null,
    ]);

    actingAs(agent())
        ->patch(route('tickets.status.update', $ticket), ['status' => 'resolved'])
        ->assertRedirect();

    expect($ticket->fresh())
        ->status->toBe(TicketStatus::Resolved)
        ->resolved_at->not->toBeNull();
});

it('assigns a ticket to an agent', function () {
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
        'assignee_id' => null,
    ]);
    $me = agent();

    actingAs($me)
        ->patch(route('tickets.assignee.update', $ticket), ['assignee_id' => $me->id])
        ->assertRedirect();

    expect($ticket->fresh()->assignee_id)->toBe($me->id);
});

it('records the first agent response when a public reply is posted', function () {
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
        'first_responded_at' => null,
    ]);

    actingAs(agent())
        ->post(route('tickets.comments.store', $ticket), [
            'body' => 'Thanks for reaching out, we are looking into this now.',
            'is_internal' => false,
        ])
        ->assertRedirect();

    expect($ticket->fresh()->first_responded_at)->not->toBeNull();
    expect($ticket->comments)->toHaveCount(1);
});

it('forces customer replies to be public (never internal notes)', function () {
    $requester = customer();
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => $requester->id,
    ]);

    actingAs($requester)
        ->post(route('tickets.comments.store', $ticket), [
            'body' => 'Any update on my issue?',
            'is_internal' => true, // should be ignored for customers
        ])
        ->assertRedirect();

    expect($ticket->comments()->first()->is_internal)->toBeFalse();
});

it('forbids a customer from updating a ticket', function () {
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
    ]);

    actingAs(customer())
        ->patch(route('tickets.status.update', $ticket), ['status' => 'closed'])
        ->assertForbidden();
});

it('only lets admins delete tickets', function () {
    $ticket = Ticket::factory()->recycle(Category::factory()->create())->create([
        'requester_id' => customer()->id,
    ]);

    // An agent cannot delete.
    actingAs(agent())
        ->delete(route('tickets.destroy', $ticket))
        ->assertForbidden();

    // An admin can.
    actingAs(User::factory()->admin()->create())
        ->delete(route('tickets.destroy', $ticket))
        ->assertRedirect();

    expect(Ticket::find($ticket->id))->toBeNull();
});
