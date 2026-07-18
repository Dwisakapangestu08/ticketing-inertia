<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->randomElement([
            'Billing', 'Technical Issue', 'Account', 'Feature Request',
            'Bug Report', 'Onboarding', 'Integrations', 'Security',
        ]);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'color' => fake()->randomElement(['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']),
        ];
    }
}
