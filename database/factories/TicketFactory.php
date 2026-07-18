<?php

namespace Database\Factories;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $priority = fake()->randomElement(TicketPriority::cases());
        $status = fake()->randomElement(TicketStatus::cases());
        $createdAt = fake()->dateTimeBetween('-30 days', '-1 hour');
        $lastActivity = fake()->dateTimeBetween($createdAt, 'now');

        return [
            'subject' => rtrim(fake()->sentence(nbWords: 6), '.'),
            'body' => fake()->paragraphs(nb: 3, asText: true),
            'status' => $status,
            'priority' => $priority,
            'priority_weight' => $priority->weight(),
            'category_id' => Category::factory(),
            'requester_id' => User::factory()->customer(),
            'assignee_id' => null,
            'first_responded_at' => null,
            'resolved_at' => $status->isTerminal() ? $lastActivity : null,
            'last_activity_at' => $lastActivity,
            'created_at' => $createdAt,
            'updated_at' => $lastActivity,
        ];
    }

    public function assignedTo(User $agent): static
    {
        return $this->state(fn () => ['assignee_id' => $agent->id]);
    }
}
