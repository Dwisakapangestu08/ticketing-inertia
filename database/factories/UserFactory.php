<?php

namespace Database\Factories;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    /**
     * A small palette so seeded avatars look intentional, not random noise.
     *
     * @var array<int, string>
     */
    private const AVATAR_COLORS = [
        '#6366f1', '#0ea5e9', '#10b981', '#f59e0b',
        '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6',
    ];

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => UserRole::Customer,
            'job_title' => null,
            'avatar_color' => fake()->randomElement(self::AVATAR_COLORS),
        ];
    }

    public function agent(): static
    {
        return $this->state(fn () => [
            'role' => UserRole::Agent,
            'job_title' => fake()->randomElement(['Support Engineer', 'Support Specialist', 'Technical Support']),
        ]);
    }

    public function admin(): static
    {
        return $this->state(fn () => [
            'role' => UserRole::Admin,
            'job_title' => 'Support Lead',
        ]);
    }

    public function customer(): static
    {
        return $this->state(fn () => [
            'role' => UserRole::Customer,
            'job_title' => fake()->jobTitle(),
        ]);
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }
}
