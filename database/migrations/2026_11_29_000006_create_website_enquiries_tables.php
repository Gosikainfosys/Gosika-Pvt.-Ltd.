<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('company')->nullable();
            $table->string('interested_service')->nullable();
            $table->string('project_budget')->nullable();
            $table->text('message');
            $table->string('source_page')->nullable();
            $table->string('form_type')->default('contact_us'); // quick_enquiry, contact_us, get_quote, start_project, service_enquiry
            $table->string('status')->default('new'); // new, contacted, in_discussion, proposal_sent, converted, rejected, closed
            $table->foreignId('assigned_to')->nullable()->constrained('employees')->nullOnDelete();
            $table->date('follow_up_date')->nullable();
            $table->foreignId('converted_project_id')->nullable()->constrained('projects')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });

        Schema::create('enquiry_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_enquiry_id')->constrained('website_enquiries')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note');
            $table->string('type')->default('note'); // note, call, email, meeting, status_change
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enquiry_notes');
        Schema::dropIfExists('website_enquiries');
    }
};
