<?php

namespace App\Enums;

/**
 * Business priority of a ticket. The backing value is a string for readability
 * in the database, while {@see self::weight()} exposes a numeric ordering used
 * for "sort by priority" without a fragile CASE expression in SQL.
 */
enum TicketPriority: string
{
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';
    case Urgent = 'urgent';

    public function label(): string
    {
        return match ($this) {
            self::Low => 'Low',
            self::Medium => 'Medium',
            self::High => 'High',
            self::Urgent => 'Urgent',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Low => 'slate',
            self::Medium => 'sky',
            self::High => 'orange',
            self::Urgent => 'red',
        };
    }

    /**
     * Numeric weight so the database can ORDER BY a real column
     * (stored alongside the string) instead of a CASE expression.
     */
    public function weight(): int
    {
        return match ($this) {
            self::Low => 10,
            self::Medium => 20,
            self::High => 30,
            self::Urgent => 40,
        };
    }

    /**
     * @return array{value: string, label: string, color: string, weight: int}
     */
    public function toArray(): array
    {
        return [
            'value' => $this->value,
            'label' => $this->label(),
            'color' => $this->color(),
            'weight' => $this->weight(),
        ];
    }

    /**
     * @return array<int, array{value: string, label: string, color: string, weight: int}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => $case->toArray(), self::cases());
    }
}
