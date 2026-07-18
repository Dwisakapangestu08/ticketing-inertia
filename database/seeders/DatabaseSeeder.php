<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Tag;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    // NOTE: we deliberately do NOT use WithoutModelEvents — the Ticket model's
    // `created` event generates the human reference (TKT-00001), so events must
    // fire while seeding.
    public function run(): void
    {
        // -- People -----------------------------------------------------------
        User::factory()->admin()->create([
            'name' => 'Avery Stone',
            'email' => 'admin@helpdesk.test',
        ]);

        // The demo agent that ActAsDemoUser signs in on every request.
        $demoAgent = User::factory()->agent()->create([
            'name' => 'Jordan Blake',
            'email' => 'agent@helpdesk.test',
        ]);

        $agents = User::factory()->count(4)->agent()->create()->push($demoAgent);
        $customers = User::factory()->count(24)->customer()->create();

        // -- Reference data ---------------------------------------------------
        $categories = Category::factory()->count(6)->create();
        $tags = Tag::factory()->count(8)->create();

        // -- Tickets ----------------------------------------------------------
        // recycle($categories) makes the factory reuse the 6 seeded categories
        // instead of creating new ones; the closures pick real requesters/agents
        // per row so we get a realistic distribution without extra inserts.
        Ticket::factory()
            ->count(140)
            ->recycle($categories)
            ->create([
                'requester_id' => fn () => $customers->random()->id,
                'assignee_id' => fn () => fake()->boolean(78) ? $agents->random()->id : null,
            ])
            ->each(function (Ticket $ticket) use ($tags, $agents): void {
                // Attach 0–3 random tags.
                $ticket->tags()->attach(
                    $tags->shuffle()->take(rand(0, 3))->pluck('id')->all()
                );

                // Build a small conversation thread from the requester + agents.
                $threadSize = rand(0, 4);

                for ($i = 0; $i < $threadSize; $i++) {
                    $fromAgent = fake()->boolean(60);

                    Comment::factory()->create([
                        'ticket_id' => $ticket->id,
                        'user_id' => $fromAgent ? $agents->random()->id : $ticket->requester_id,
                        // Only staff replies can be internal notes.
                        'is_internal' => $fromAgent && fake()->boolean(30),
                    ]);
                }
            });
    }
}
