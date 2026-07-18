<?php

use App\Enums\UserRole;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default(UserRole::Agent->value)->after('email');
            $table->string('job_title')->nullable()->after('role');
            // Deterministic avatar color so the UI can render initials avatars
            // without an extra assets pipeline.
            $table->string('avatar_color', 7)->default('#6366f1')->after('job_title');

            // Filtering the queue "assigned to agents" is common enough to index.
            $table->index('role');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropColumn(['role', 'job_title', 'avatar_color']);
        });
    }
};
