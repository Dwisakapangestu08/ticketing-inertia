<?php

use App\Enums\TicketStatus;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Policy-level tests for TicketPolicy::reassign()
|--------------------------------------------------------------------------
|
| Business rules under test:
|   - Admin may always reassign (granted by before(), bypassing reassign()).
|   - Agent may reassign a ticket that is unassigned OR assigned to themselves.
|   - Agent may NOT reassign a ticket held by another agent.
|   - Nobody may reassign a ticket in a terminal state (Resolved / Closed).
|   - Customers may never reassign.
|
| We assert against the Gate via can()/cannot() so before() runs exactly like
| it does behind $this->authorize('reassign', $ticket) in the controller.
*/

/**
 * Build an Open ticket in a known state. Status is pinned explicitly because
 * the factory otherwise picks a random status (which could be terminal and
 * make these assertions flaky).
 */
function reassignTicket(array $attributes = []): Ticket
{
    return Ticket::factory()
        ->recycle(Category::factory()->create())
        ->create(array_merge([
            'status' => TicketStatus::Open,
            'assignee_id' => null,
            'requester_id' => User::factory()->customer(),
        ], $attributes));
}

it('lets an agent reassign an unassigned ticket', function () {
    $agent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => null]);

    expect($agent->can('reassign', $ticket))->toBeTrue();
});

it('lets an agent reassign a ticket assigned to themselves', function () {
    $agent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => $agent->id]);

    expect($agent->can('reassign', $ticket))->toBeTrue();
});

it('forbids an agent from reassigning a ticket held by another agent', function () {
    $agent = User::factory()->agent()->create();
    $otherAgent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => $otherAgent->id]);

    expect($agent->can('reassign', $ticket))->toBeFalse();
});

it('forbids an agent from reassigning a closed ticket, even their own', function () {
    $agent = User::factory()->agent()->create();
    $ticket = reassignTicket([
        'status' => TicketStatus::Closed,
        'assignee_id' => $agent->id,
    ]);

    expect($agent->can('reassign', $ticket))->toBeFalse();
});

it('forbids an agent from reassigning a resolved ticket (isTerminal covers it)', function () {
    $agent = User::factory()->agent()->create();
    $ticket = reassignTicket([
        'status' => TicketStatus::Resolved,
        'assignee_id' => null,
    ]);

    expect($agent->can('reassign', $ticket))->toBeFalse();
});

it('never lets a customer reassign a ticket', function () {
    $customer = User::factory()->customer()->create();
    $ticket = reassignTicket(['assignee_id' => null]);

    expect($customer->can('reassign', $ticket))->toBeFalse();
});

it('lets an admin reassign any ticket via before(), even one held by another agent', function () {
    $admin = User::factory()->admin()->create();
    $otherAgent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => $otherAgent->id]);

    expect($admin->can('reassign', $ticket))->toBeTrue();
});

it('lets an admin reassign even a closed ticket via before()', function () {
    $admin = User::factory()->admin()->create();
    $ticket = reassignTicket(['status' => TicketStatus::Closed]);

    expect($admin->can('reassign', $ticket))->toBeTrue();
});

/*
|--------------------------------------------------------------------------
| Endpoint wiring — proves the controller actually calls authorize('reassign')
|--------------------------------------------------------------------------
*/

it('returns 403 when an agent tries to reassign another agent\'s ticket via the endpoint', function () {
    $agent = User::factory()->agent()->create();
    $otherAgent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => $otherAgent->id]);

    actingAs($agent)
        ->patch(route('tickets.assignee.update', $ticket), ['assignee_id' => $agent->id])
        ->assertForbidden();

    expect($ticket->fresh()->assignee_id)->toBe($otherAgent->id);
});

it('lets an agent claim an unassigned ticket via the endpoint', function () {
    $agent = User::factory()->agent()->create();
    $ticket = reassignTicket(['assignee_id' => null]);

    actingAs($agent)
        ->patch(route('tickets.assignee.update', $ticket), ['assignee_id' => $agent->id])
        ->assertRedirect();

    expect($ticket->fresh()->assignee_id)->toBe($agent->id);
});
