<?php

namespace App\Queries;

use App\Models\Ticket;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/**
 * Encapsulates every read concern of the ticket queue: column selection,
 * eager loading, filtering, sorting and pagination.
 *
 * Keeping this out of the controller means:
 *   - the controller stays a thin HTTP adapter,
 *   - the exact same query can be reused (exports, API, tests),
 *   - the "what columns / relations do we actually need" decision lives in one
 *     place, which is where N+1 problems are prevented.
 */
final class TicketIndexQuery
{
    /**
     * @param  array<string, mixed>  $filters  Already-validated filter bag.
     */
    public function __construct(
        private readonly array $filters,
        private readonly ?int $currentUserId = null,
    ) {}

    /**
     * @return LengthAwarePaginator<Ticket>
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return $this->baseQuery()
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * @return Builder<Ticket>
     */
    public function baseQuery(): Builder
    {
        return Ticket::query()
            // Select only the columns the list view renders. Fetching `body`
            // (a TEXT column) for every row is a classic hidden cost.
            ->select([
                'id', 'reference', 'subject', 'status', 'priority', 'priority_weight',
                'category_id', 'requester_id', 'assignee_id', 'last_activity_at', 'created_at',
            ])
            // Eager load the three relations the row needs, each trimmed to the
            // columns actually displayed -> no N+1, minimal payload.
            ->with([
                'category:id,name,color,slug',
                'assignee:id,name,avatar_color',
                'requester:id,name,avatar_color',
            ])
            // Aggregate instead of loading the whole thread just to show a count.
            ->withCount('comments')
            ->tap(fn (Builder $query) => $this->applyFilters($query))
            ->tap(fn (Builder $query) => $this->applySort($query));
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    private function applyFilters(Builder $query): void
    {
        $query
            ->search($this->filter('search'))
            ->status($this->filter('status'))
            ->priority($this->filter('priority'))
            ->category($this->filter('category') ? (int) $this->filter('category') : null)
            ->assignee($this->filter('assignee'), $this->currentUserId);
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    private function applySort(Builder $query): void
    {
        match ($this->filter('sort')) {
            'oldest' => $query->orderBy('created_at'),
            'subject' => $query->orderBy('subject'),
            // priority_weight is denormalised + indexed for exactly this.
            'priority' => $query->orderByDesc('priority_weight')->orderByDesc('last_activity_at'),
            default => $query->orderByDesc('last_activity_at'),
        };
    }

    private function filter(string $key): ?string
    {
        $value = $this->filters[$key] ?? null;

        return $value === '' ? null : $value;
    }

    /**
     * The current filter state echoed back to the front-end so inputs stay
     * controlled and shareable via the URL.
     *
     * @return array<string, string|null>
     */
    public function state(): array
    {
        return [
            'search' => $this->filter('search'),
            'status' => $this->filter('status'),
            'priority' => $this->filter('priority'),
            'category' => $this->filter('category'),
            'assignee' => $this->filter('assignee'),
            'sort' => $this->filter('sort') ?? 'latest',
        ];
    }
}
