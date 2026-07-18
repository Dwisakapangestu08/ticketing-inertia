<?php

namespace App\Enums;

/**
 * Coarse-grained role used by the authorization layer (policies + gates).
 *
 * Agents and admins operate the helpdesk; customers only own the tickets they
 * created. Keeping the role as an enum lets policies read like business rules:
 * `$user->role === UserRole::Agent`.
 */
enum UserRole: string
{
    case Admin = 'admin';
    case Agent = 'agent';
    case Customer = 'customer';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::Agent => 'Support Agent',
            self::Customer => 'Customer',
        };
    }

    /**
     * Whether this role is allowed to work the queue (be assigned tickets,
     * post internal notes, change status).
     */
    public function isStaff(): bool
    {
        return in_array($this, [self::Admin, self::Agent], true);
    }
}
