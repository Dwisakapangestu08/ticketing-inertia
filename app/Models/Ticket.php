<?php

namespace App\Models;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\TicketSource;
use Database\Factories\TicketFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $reference
 * @property string $subject
 * @property string $body
 * @property TicketStatus $status
 * @property TicketPriority $priority
 * @property int $priority_weight
 * @property int $category_id
 * @property int $requester_id
 * @property int|null $assignee_id
 * @property Carbon|null $first_responded_at
 * @property Carbon|null $resolved_at
 * @property Carbon $last_activity_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property TicketSource $source
 * @property-read Category $category
 * @property-read User $requester
 * @property-read User|null $assignee
 */
#[Fillable([
    'subject',
    'body',
    'status',
    'priority',
    'category_id',
    'requester_id',
    'assignee_id',
    'source',
])]
class Ticket extends Model
{
    /** @use HasFactory<TicketFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => TicketStatus::class,
            'priority' => TicketPriority::class,
            'source' => TicketSource::class,
            'first_responded_at' => 'datetime',
            'resolved_at' => 'datetime',
            'last_activity_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        // Keep the denormalised weight in sync with the priority enum so the
        // "sort by priority" query stays a plain indexed ORDER BY.
        static::saving(function (Ticket $ticket): void {
            if ($ticket->isDirty('priority')) {
                $ticket->priority_weight = $ticket->priority->weight();
            }
        });

        // Derive the human reference from the primary key once it exists.
        static::created(function (Ticket $ticket): void {
            $ticket->reference = 'TKT-' . str_pad((string) $ticket->id, 5, '0', STR_PAD_LEFT);
            $ticket->saveQuietly();
        });
    }

    // -- Relationships -------------------------------------------------------

    /**
     * @return BelongsTo<Category, Ticket>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return BelongsTo<User, Ticket>
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /**
     * @return BelongsTo<User, Ticket>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * @return HasMany<Comment>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->oldest();
    }

    /**
     * @return BelongsToMany<Tag>
     */
    public function tags(): BelongsToMany
    {
        // Explicit pivot table name (our migration uses ticket_tag rather than
        // the alphabetical tag_ticket convention).
        return $this->belongsToMany(Tag::class, 'ticket_tag');
    }

    // -- Query scopes (composed by App\Queries\TicketIndexQuery) -------------

    /**
     * Free-text search across the reference and subject. Uses LIKE so it works
     * on every driver; swap for whereFullText / a search engine in production.
     *
     * @param  Builder<Ticket>  $query
     */
    public function scopeSearch(Builder $query, ?string $term): void
    {
        $query->when(filled($term), function (Builder $query) use ($term): void {
            $like = '%' . str_replace(['%', '_'], ['\%', '\_'], (string) $term) . '%';

            $query->where(function (Builder $query) use ($like): void {
                $query->where('reference', 'like', $like)
                    ->orWhere('subject', 'like', $like);
            });
        });
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    public function scopeStatus(Builder $query, ?string $status): void
    {
        $query->when(
            $status && TicketStatus::tryFrom($status),
            fn(Builder $query) => $query->where('status', $status),
        );
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    public function scopePriority(Builder $query, ?string $priority): void
    {
        $query->when(
            $priority && TicketPriority::tryFrom($priority),
            fn(Builder $query) => $query->where('priority', $priority),
        );
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    public function scopeCategory(Builder $query, ?int $categoryId): void
    {
        $query->when($categoryId, fn(Builder $query) => $query->where('category_id', $categoryId));
    }

    /**
     * Filter by assignee. Supports the sentinel values "me" (current agent) and
     * "unassigned" in addition to a concrete user id.
     *
     * @param  Builder<Ticket>  $query
     */
    public function scopeAssignee(Builder $query, ?string $assignee, ?int $currentUserId = null): void
    {
        match (true) {
            $assignee === 'unassigned' => $query->whereNull('assignee_id'),
            $assignee === 'me' && $currentUserId !== null => $query->where('assignee_id', $currentUserId),
            is_numeric($assignee) => $query->where('assignee_id', (int) $assignee),
            default => null,
        };
    }
}
