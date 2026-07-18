<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();

            // Human-facing identifier (TKT-00123). Derived from the primary key
            // in the model's `created` event, so it is nullable at INSERT time
            // and filled a moment later. Unique + indexed for direct lookups.
            $table->string('reference')->nullable()->unique();

            $table->string('subject');
            $table->text('body');

            $table->string('status')->default('open');
            $table->string('priority')->default('medium');
            // Denormalised numeric weight of the priority so "sort by priority"
            // is a plain indexed ORDER BY instead of a CASE expression.
            $table->unsignedTinyInteger('priority_weight')->default(20);

            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('requester_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('assignee_id')->nullable()->constrained('users')->nullOnDelete();

            // SLA / reporting timestamps.
            $table->timestamp('first_responded_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            // Kept in sync on every reply so the queue can sort by "most recent
            // activity" without a subquery against the comments table.
            $table->timestamp('last_activity_at')->useCurrent();

            $table->timestamps();

            // --- Indexes tuned to the actual access patterns ------------------
            // Queue view: filter by status, order by priority then recency.
            $table->index(['status', 'priority_weight', 'created_at']);
            // "My tickets" / agent workload: assignee + status.
            $table->index(['assignee_id', 'status']);
            // Category filter and the dashboard "by category" aggregate.
            $table->index('category_id');
            // Default sort in the queue.
            $table->index('last_activity_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
