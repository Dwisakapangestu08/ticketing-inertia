<?php

namespace Database\Factories;

use App\Models\Tag;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Tag>
 */
class TagFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->randomElement([
            'mobile', 'web', 'api', 'payments', 'regression',
            'vip', 'sla-risk', 'documentation', 'performance', 'ui',
        ]);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'color' => fake()->randomElement(['#64748b', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']),
        ];
    }
}
