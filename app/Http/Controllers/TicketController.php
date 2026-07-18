<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\CreateTicket;
use App\Actions\Tickets\UpdateTicket;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\TagResource;
use App\Http\Resources\TicketListResource;
use App\Http\Resources\TicketResource;
use App\Http\Resources\UserResource;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Ticket;
use App\Models\User;
use App\Queries\TicketIndexQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    /**
     * The paginated queue. All read logic lives in TicketIndexQuery; this
     * method just wires HTTP <-> that query and shapes the Inertia payload.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Ticket::class);

        $filters = $request->only(['search', 'status', 'priority', 'category', 'assignee', 'sort']);

        $query = new TicketIndexQuery($filters, $request->user()?->id);
        $tickets = $query->paginate(perPage: 12);

        return Inertia::render('tickets/index', [
            'tickets' => TicketListResource::collection($tickets),
            // Echoed so the React filter controls stay in sync with the URL.
            'filters' => $query->state(),
            // A plain closure prop: evaluated on a full page load (so the filter
            // dropdowns are populated) but SKIPPED on the partial reloads that
            // filtering/paging trigger (`only: ['tickets','filters']`) -> these
            // option queries never run again while the user filters.
            'filterOptions' => fn () => $this->filterOptions(),
        ]);
    }

    public function show(Ticket $ticket): Response
    {
        $this->authorize('view', $ticket);

        // Eager load exactly the graph the detail page renders — no N+1, and
        // comment authors are loaded in one extra query rather than one-per-row.
        $ticket->load([
            'category:id,name,color,slug',
            'requester:id,name,avatar_color,job_title,role',
            'assignee:id,name,avatar_color,job_title,role',
            'tags:id,name,color,slug',
            'comments.author:id,name,avatar_color,role',
        ]);

        return Inertia::render('tickets/show', [
            'ticket' => new TicketResource($ticket),
            // Lazily evaluated but included on load: needed for the assign +
            // status controls in the ticket header.
            'agents' => fn () => $this->agents(),
            'statusOptions' => TicketStatus::options(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Ticket::class);

        return Inertia::render('tickets/create', [
            'options' => $this->formOptions(),
        ]);
    }

    public function store(StoreTicketRequest $request, CreateTicket $action): RedirectResponse
    {
        $ticket = $action->handle($request->validated());

        return redirect()
            ->route('tickets.show', $ticket)
            ->with('success', "Ticket {$ticket->reference} created.");
    }

    public function edit(Ticket $ticket): Response
    {
        $this->authorize('update', $ticket);

        $ticket->load(['tags:id', 'category:id,name,color,slug', 'assignee:id,name', 'requester:id,name']);

        return Inertia::render('tickets/edit', [
            'ticket' => new TicketResource($ticket),
            'options' => $this->formOptions(),
        ]);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket, UpdateTicket $action): RedirectResponse
    {
        $action->handle($ticket, $request->validated());

        return redirect()
            ->route('tickets.show', $ticket)
            ->with('success', "Ticket {$ticket->reference} updated.");
    }

    public function destroy(Ticket $ticket): RedirectResponse
    {
        $this->authorize('delete', $ticket);

        $reference = $ticket->reference;
        $ticket->delete();

        return redirect()
            ->route('tickets.index')
            ->with('success', "Ticket {$reference} deleted.");
    }

    // -- Shared option builders ---------------------------------------------

    /**
     * @return array<string, mixed>
     */
    private function filterOptions(): array
    {
        return [
            'statuses' => TicketStatus::options(),
            'priorities' => TicketPriority::options(),
            'categories' => CategoryResource::collection(
                Category::query()->select(['id', 'name', 'slug', 'color'])->orderBy('name')->get()
            ),
            'agents' => $this->agents(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'categories' => CategoryResource::collection(
                Category::query()->select(['id', 'name', 'slug', 'color'])->orderBy('name')->get()
            ),
            'agents' => $this->agents(),
            'requesters' => UserResource::collection(
                User::query()->select(['id', 'name', 'avatar_color', 'job_title'])->orderBy('name')->get()
            ),
            'priorities' => TicketPriority::options(),
            'statuses' => TicketStatus::options(),
            'tags' => TagResource::collection(
                Tag::query()->select(['id', 'name', 'slug', 'color'])->orderBy('name')->get()
            ),
        ];
    }

    /**
     * Staff members who can be assigned a ticket.
     *
     * @return AnonymousResourceCollection
     */
    private function agents()
    {
        return UserResource::collection(
            User::query()
                ->select(['id', 'name', 'avatar_color', 'job_title'])
                ->whereIn('role', ['admin', 'agent'])
                ->orderBy('name')
                ->get()
        );
    }
}
