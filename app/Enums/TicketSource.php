<?php

namespace App\Enums;

enum TicketSource: string
{
    case Email = 'email';
    case WebForm = 'web_form';
    case Phone = 'phone';

    public function label(): string
    {
        return match ($this) {
            self::Email => 'Email',
            self::WebForm => 'Web Form',
            self::Phone => 'Phone',
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::Email => 'Inbox',
            self::WebForm => 'Ticket',
            self::Phone => 'User',
        };
    }

    public function toArray(): array
    {
        return [
            'value' => $this->value,
            'label' => $this->label(),
            'icon' => $this->icon(),
        ];
    }
}
