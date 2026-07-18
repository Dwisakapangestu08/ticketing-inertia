<?php

use App\Enums\TicketStatus;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

it('renders the dashboard with inline KPIs and defers the heavier insights', function () {
    $category = Category::factory()->create();
    Ticket::factory()->count(4)->recycle($category)->create([
        'requester_id' => User::factory()->customer()->create()->id,
        'status' => TicketStatus::Open,
    ]);

    actingAs(User::factory()->agent()->create())
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            // KPIs are sent inline so the page paints immediately.
            ->has('kpis', fn (Assert $kpis) => $kpis
                ->where('open', 4)
                ->has('pending')
                ->has('unassigned')
                ->has('urgent')
                ->etc()
            )
            // The insights are deferred -> absent on the initial page load.
            ->missing('categoryBreakdown')
            ->missing('agentWorkload')
            ->missing('volumeTrend')
            ->missing('recentTickets')
        );
});

it('resolves the deferred insights on a partial reload', function () {
    $category = Category::factory()->create();
    Ticket::factory()->count(2)->recycle($category)->create([
        'requester_id' => User::factory()->customer()->create()->id,
    ]);

    // A partial reload: an Inertia request that asks only for the deferred
    // props by name. It must carry the current asset version, else Inertia
    // answers 409 (version mismatch).
    $version = app(HandleInertiaRequests::class)->version(Request::create('/'));

    actingAs(User::factory()->agent()->create())
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => (string) $version,
            'X-Inertia-Partial-Component' => 'dashboard',
            'X-Inertia-Partial-Data' => 'volumeTrend,categoryBreakdown,agentWorkload,recentTickets',
        ])
        ->get(route('dashboard'))
        ->assertOk()
        // A partial reload returns raw Inertia JSON (not an HTML page), so we
        // assert against the JSON body rather than the assertInertia helper.
        ->assertJsonPath('component', 'dashboard')
        ->assertJsonCount(14, 'props.volumeTrend')   // gap-filled 14-day series
        ->assertJsonStructure(['props' => ['categoryBreakdown', 'agentWorkload', 'recentTickets']])
        ->assertJsonMissingPath('props.kpis');       // not requested in this partial
});
