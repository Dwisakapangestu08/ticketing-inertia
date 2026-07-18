<?php

namespace App\Enums;

/**
 * The lifecycle states a support ticket can move through.
 *
 * Backed enums give us a single source of truth that is shared across the
 * database (cast), validation rules, Eloquent scopes and the API resources
 * that feed the React front-end. UI metadata (label + color) lives here too so
 * the front-end never has to re-implement business meaning.
 */
enum TicketStatus: string
{
    case Open = 'open';
    case Pending = 'pending';
    case Resolved = 'resolved';
    case Closed = 'closed';

    /**
     * Human readable label rendered in the UI.
     */
    public function label(): string
    {
        return match ($this) {
            self::Open => 'Open',
            self::Pending => 'Pending',
            self::Resolved => 'Resolved',
            self::Closed => 'Closed',
        };
    }

    /**
     * Design-system color token consumed by the <Badge> component.
     */
    public function color(): string
    {
        return match ($this) {
            self::Open => 'blue',
            self::Pending => 'amber',
            self::Resolved => 'emerald',
            self::Closed => 'slate',
        };
    }

    /**
     * Terminal states no longer count as "active" work for an agent.
     */
    public function isTerminal(): bool
    {
        return in_array($this, [self::Resolved, self::Closed], true);
    }

    /**
     * Serialised shape sent to the front-end so the UI can render a badge
     * without hard-coding business rules.
     *
     * @return array{value: string, label: string, color: string}
     */
    public function toArray(): array
    {
        return [
            'value' => $this->value,
            'label' => $this->label(),
            'color' => $this->color(),
        ];
    }

    /**
     * All cases serialised for filter dropdowns.
     *
     * @return array<int, array{value: string, label: string, color: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => $case->toArray(), self::cases());
    }
}
