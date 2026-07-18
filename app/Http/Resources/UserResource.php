<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'initials' => $this->initials(),
            'avatar_color' => $this->avatar_color,
            // `role` is loaded on the full profile but not on trimmed selects;
            // whenNotNull keeps the payload honest.
            'role' => $this->whenNotNull($this->role?->label()),
            'job_title' => $this->job_title,
            // Drives staff-only UI (e.g. the internal-note toggle). Falls back
            // to false when the role column wasn't selected.
            'is_staff' => $this->role?->isStaff() ?? false,
        ];
    }
}
