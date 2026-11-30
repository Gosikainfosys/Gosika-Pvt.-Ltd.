<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('website_settings', function (Blueprint $table) {
            $table->string('favicon_path')->nullable()->after('footer_logo_path');
            $table->string('hero_background_path')->nullable()->after('favicon_path');
            $table->string('hero_mascot_path')->nullable()->after('hero_background_path');
            $table->string('default_og_image_path')->nullable()->after('hero_mascot_path');
        });
    }

    public function down(): void
    {
        Schema::table('website_settings', function (Blueprint $table) {
            $table->dropColumn([
                'favicon_path',
                'hero_background_path',
                'hero_mascot_path',
                'default_og_image_path',
            ]);
        });
    }
};
