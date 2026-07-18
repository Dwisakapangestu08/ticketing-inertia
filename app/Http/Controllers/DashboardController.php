<?php

namespace App\Http\Controllers;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Resources\TicketListResource;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * The dashboard splits its data into two tiers:
     *
     *   1. KPI counters — cheap, computed with ONE grouped query, returned
     *      inline so the page paints immediately.
     *   2. Heavier aggregates (per-category, per-agent, 14-day trend, recent
     *      activity) — wrapped in Inertia::defer so they stream in a second
     *      request AFTER first paint, grouped so they load in parallel.
     */
    public function index(): Response
    {
        return Inertia::render('dashboard', [
            'kpis' => fn () => $this->kpis(),

            // Deferred + grouped: these four resolve together in one follow-up
            // request instead of blocking the initial render.
            'categoryBreakdown' => Inertia::defer(fn () => $this->categoryBreakdown(), 'insights'),
            'agentWorkload' => Inertia::defer(fn () => $this->agentWorkload(), 'insights'),
            'volumeTrend' => Inertia::defer(fn () => $this->volumeTrend(), 'insights'),
            'recentTickets' => Inertia::defer(fn () => $this->recentTickets(), 'insights'),
        ]);
    }

    /**
     * All status counts in a single grouped query, plus two targeted counts.
     *
     * @return array<string, int>
     */
    private function kpis(): array
    {
        /** @var Collection<string, int> $byStatus */
        $byStatus = Ticket::query()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        return [
            'open' => (int) $byStatus->get(TicketStatus::Open->value, 0),
            'pending' => (int) $byStatus->get(TicketStatus::Pending->value, 0),
            'resolved' => (int) $byStatus->get(TicketStatus::Resolved->value, 0),
            'closed' => (int) $byStatus->get(TicketStatus::Closed->value, 0),
            'unassigned' => Ticket::query()
                ->whereNull('assignee_id')
                ->whereNotIn('status', [TicketStatus::Resolved->value, TicketStatus::Closed->value])
                ->count(),
            'urgent' => Ticket::query()
                ->where('priority', TicketPriority::Urgent->value)
                ->whereNotIn('status', [TicketStatus::Resolved->value, TicketStatus::Closed->value])
                ->count(),
        ];
    }

    /**
     * Ticket volume per category — a single aggregate query via withCount.
     *
     * @return array<int, array{name:string, color:string, count:int}>
     */
    private function categoryBreakdown(): array
    {
        return Category::query()
            ->select(['id', 'name', 'color'])
            ->withCount('tickets')
            ->orderByDesc('tickets_count')
            ->get()
            ->map(fn (Category $category) => [
                'name' => $category->name,
                'color' => $category->color,
                'count' => $category->tickets_count,
            ])
            ->all();
    }

    /**
     * Active (non-terminal) workload per staff member.
     *
     * @return array<int, array{id:int, name:string, avatar_color:string, active:int}>
     */
    private function agentWorkload(): array
    {
        return User::query()
            ->select(['id', 'name', 'avatar_color'])
            ->whereIn('role', ['admin', 'agent'])
            ->withCount(['assignedTickets as active_count' => function ($query): void {
                $query->whereNotIn('status', [TicketStatus::Resolved->value, TicketStatus::Closed->value]);
            }])
            ->orderByDesc('active_count')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'avatar_color' => $user->avatar_color,
                'active' => $user->active_count,
            ])
            ->all();
    }

    /**
     * A gap-filled 14-day created-ticket trend for the sparkline/area chart.
     * One grouped query; the missing days are back-filled in PHP.
     *
     * @return array<int, array{date:string, total:int}>
     */
    private function volumeTrend(): array
    {
        $start = Carbon::today()->subDays(13);

        $counts = Ticket::query()
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->where('created_at', '>=', $start)
            ->groupBy('day')
            ->pluck('total', 'day');

        return collect(range(0, 13))
            ->map(function (int $offset) use ($start, $counts) {
                $day = $start->copy()->addDays($offset)->toDateString();

                return ['date' => $day, 'total' => (int) $counts->get($day, 0)];
            })
            ->all();
    }

    /**
     * The five most recently active tickets, reusing the lean list resource.
     *
     * @return AnonymousResourceCollection
     */
    private function recentTickets()
    {
        $tickets = Ticket::query()
            ->select([
                'id', 'reference', 'subject', 'status', 'priority', 'priority_weight',
                'category_id', 'requester_id', 'assignee_id', 'last_activity_at', 'created_at',
            ])
            ->with([
                'category:id,name,color,slug',
                'assignee:id,name,avatar_color',
                'requester:id,name,avatar_color',
            ])
            ->withCount('comments')
            ->orderByDesc('last_activity_at')
            ->limit(5)
            ->get();

        return TicketListResource::collection($tickets);
    }
}
