<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('website_enquiries', function (Blueprint $table) {
            $table->string('project_timeline', 100)->nullable()->after('project_budget');
        });

        Schema::table('website_testimonials', function (Blueprint $table) {
            $table->boolean('permission_confirmed')->default(false)->after('is_published');
        });

        Schema::table('portfolio_projects', function (Blueprint $table) {
            $table->string('project_type')->nullable()->after('client_name');
        });
    }

    public function down(): void
    {
        Schema::table('website_testimonials', function (Blueprint $table) {
            $table->dropColumn('permission_confirmed');
        });

        Schema::table('portfolio_projects', function (Blueprint $table) {
            $table->dropColumn('project_type');
        });

        Schema::table('website_enquiries', function (Blueprint $table) {
            $table->dropColumn('project_timeline');
        });
    }
};
