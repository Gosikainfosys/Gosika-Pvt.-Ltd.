<?php

use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\AssetController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CompanySettingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\DocumentTemplateController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\EmployeeDocumentController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\HolidayController;
use App\Http\Controllers\IdCardController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\MeetingController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\PublicWebsiteController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\TrainingController;
use App\Http\Controllers\VerifyIdController;
use App\Http\Controllers\WebsiteManagement\WebsiteBlogController;
use App\Http\Controllers\WebsiteManagement\WebsiteCareerController;
use App\Http\Controllers\WebsiteManagement\WebsiteDashboardController;
use App\Http\Controllers\WebsiteManagement\WebsiteEnquiryController;
use App\Http\Controllers\WebsiteManagement\WebsiteMediaController;
use App\Http\Controllers\WebsiteManagement\WebsiteNavigationController;
use App\Http\Controllers\WebsiteManagement\WebsiteNewsletterController;
use App\Http\Controllers\WebsiteManagement\WebsitePortfolioController;
use App\Http\Controllers\WebsiteManagement\WebsiteSectionController;
use App\Http\Controllers\WebsiteManagement\WebsiteSeoController;
use App\Http\Controllers\WebsiteManagement\WebsiteServiceController;
use App\Http\Controllers\WebsiteManagement\WebsiteSettingController;
use App\Http\Controllers\WebsiteManagement\WebsiteTestimonialController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

// Public Website Routes
Route::middleware('public.maintenance')->group(function () {
    Route::get('/', [PublicWebsiteController::class, 'home'])->name('public.home');
    Route::get('/about', [PublicWebsiteController::class, 'about'])->name('public.about');
    Route::get('/services', [PublicWebsiteController::class, 'services'])->name('public.services');
    Route::get('/services/{slug}', [PublicWebsiteController::class, 'serviceShow'])->name('public.services.show');
    Route::get('/solutions', [PublicWebsiteController::class, 'solutions'])->name('public.solutions');
    Route::get('/portfolio', [PublicWebsiteController::class, 'portfolio'])->name('public.portfolio');
    Route::get('/portfolio/{slug}', [PublicWebsiteController::class, 'portfolioShow'])->name('public.portfolio.show');
    Route::get('/blog', [PublicWebsiteController::class, 'blog'])->name('public.blog');
    Route::get('/blog/{slug}', [PublicWebsiteController::class, 'blogShow'])->name('public.blog.show');
    Route::get('/careers', [PublicWebsiteController::class, 'careers'])->name('public.careers');
    Route::get('/careers/{slug}', [PublicWebsiteController::class, 'careerShow'])->name('public.careers.show');
    Route::post('/careers/{slug}/apply', [PublicWebsiteController::class, 'submitJobApplication'])
        ->middleware('throttle:6,1')
        ->name('public.careers.apply');
    Route::get('/contact', [PublicWebsiteController::class, 'contact'])->name('public.contact');
    Route::get('/training', [PublicWebsiteController::class, 'training'])->name('public.training');
    Route::get('/training/courses/{course}', [PublicWebsiteController::class, 'trainingCourse'])->name('public.training.courses.show');
    Route::get('/training/courses/{course}/cover', [PublicWebsiteController::class, 'trainingCourseCover'])->name('public.training.courses.cover');
    Route::post('/training/{course}/enroll', [PublicWebsiteController::class, 'submitTrainingEnrollment'])
        ->middleware('throttle:5,1')
        ->name('public.training.enroll');
    Route::post('/enquiry', [PublicWebsiteController::class, 'submitEnquiry'])
        ->middleware('throttle:10,1')
        ->name('public.enquiry.submit');
    Route::post('/newsletter/subscribe', [PublicWebsiteController::class, 'subscribeNewsletter'])
        ->middleware('throttle:10,1')
        ->name('public.newsletter.subscribe');
    Route::get('/sitemap.xml', [PublicWebsiteController::class, 'sitemap'])->name('public.sitemap');
    Route::get('/robots.txt', [PublicWebsiteController::class, 'robots'])->name('public.robots');
    Route::get('/api/public/website', [PublicWebsiteController::class, 'apiSummary'])->name('public.api.summary');
});

// Safe public storage fallback when OS symlink is unavailable
Route::get('/storage/{path}', function (string $path) {
    $cleanPath = ltrim(str_replace(['..', '\\'], ['', '/'], $path), '/');
    if (!Storage::disk('public')->exists($cleanPath)) {
        abort(404);
    }
    return Storage::disk('public')->response($cleanPath);
})->where('path', '.*')->name('storage.fallback');

// Auth Routes
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1')->name('login.post');
Route::middleware('guest')->group(function () {
    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendPasswordResetLink'])
        ->middleware('throttle:6,1')
        ->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])
        ->middleware('throttle:6,1')
        ->name('password.update');
});
Route::get('/verify-email/{id}/{hash}', [AuthController::class, 'verifyEmail'])
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');
Route::get('/verify-id/{token}', [VerifyIdController::class, 'verify'])->name('verify.id');
Route::get('/verify-certificate/{verificationCode}', [TrainingController::class, 'verifyCertificate'])
    ->middleware('throttle:30,1')
    ->name('certificate.verify');

// Protected Administrator Routes
Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/verify-email', [AuthController::class, 'showEmailVerification'])->name('verification.notice');
    Route::post('/email/verification-notification', [AuthController::class, 'sendEmailVerification'])
        ->middleware('throttle:6,1')
        ->name('verification.send');

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Administrator Profile
    Route::get('/profile', [AuthController::class, 'showProfile'])->name('profile');
    Route::put('/profile', [AuthController::class, 'updateProfile'])->name('profile.update');
    Route::put('/profile/password', [AuthController::class, 'updatePassword'])
        ->middleware('throttle:6,1')
        ->name('profile.password.update');

    // HR - Employees
    Route::get('/employees/export-csv', [EmployeeController::class, 'exportCsv'])->name('employees.export.csv');
    Route::get('/employees/export-xlsx', [EmployeeController::class, 'exportXlsx'])->name('employees.export.xlsx');
    Route::resource('employees', EmployeeController::class);

    // HR - Departments & Designations
    Route::get('/departments', [DepartmentController::class, 'index'])->name('departments.index');
    Route::post('/departments', [DepartmentController::class, 'storeDepartment'])->name('departments.store');
    Route::delete('/departments/{department}', [DepartmentController::class, 'destroyDepartment'])->name('departments.destroy');
    Route::post('/designations', [DepartmentController::class, 'storeDesignation'])->name('designations.store');
    Route::delete('/designations/{designation}', [DepartmentController::class, 'destroyDesignation'])->name('designations.destroy');

    // HR - Attendance
    Route::get('/attendance', [AttendanceController::class, 'index'])->name('attendance.index');
    Route::post('/attendance/single', [AttendanceController::class, 'markSingle'])->name('attendance.single');
    Route::post('/attendance/batch', [AttendanceController::class, 'markBatch'])->name('attendance.batch');
    Route::get('/attendance/calendar', [AttendanceController::class, 'calendar'])->name('attendance.calendar');
    Route::get('/attendance/history', [AttendanceController::class, 'history'])->name('attendance.history');
    Route::put('/attendance/{attendance}', [AttendanceController::class, 'update'])->name('attendance.update');
    Route::get('/attendance/export-csv', [AttendanceController::class, 'exportCsv'])->name('attendance.export.csv');
    Route::get('/attendance/export-xlsx', [AttendanceController::class, 'exportXlsx'])->name('attendance.export.xlsx');

    // HR - Leave
    Route::get('/leave-management', [LeaveController::class, 'index'])->name('leave.index');
    Route::post('/leave-management', [LeaveController::class, 'store'])->name('leave.store');
    Route::patch('/leave-management/{leaveRequest}/status', [LeaveController::class, 'updateStatus'])->name('leave.status');
    Route::post('/leave-types', [LeaveController::class, 'storeType'])->name('leave.types.store');

    // HR - Holidays
    Route::get('/holidays', [HolidayController::class, 'index'])->name('holidays.index');
    Route::post('/holidays', [HolidayController::class, 'store'])->name('holidays.store');
    Route::delete('/holidays/{holiday}', [HolidayController::class, 'destroy'])->name('holidays.destroy');

    // HR - Payroll
    Route::get('/payroll', [PayrollController::class, 'index'])->name('payroll.index');
    Route::post('/payroll/generate', [PayrollController::class, 'generateMonthly'])->name('payroll.generate');
    Route::get('/payroll/{salary}/pdf', [PayrollController::class, 'downloadSlipPdf'])->name('payroll.slip.pdf');
    Route::get('/payroll/bulk-pdf', [PayrollController::class, 'downloadBulkPdf'])->name('payroll.bulk.pdf');
    Route::get('/payroll/export-csv', [PayrollController::class, 'exportCsv'])->name('payroll.export.csv');
    Route::get('/payroll/export-xlsx', [PayrollController::class, 'exportXlsx'])->name('payroll.export.xlsx');

    // HR - Employee ID Cards Studio
    Route::get('/employee-id-cards', [IdCardController::class, 'index'])->name('idcards.index');
    Route::get('/employee-id-cards/{employee}/pdf', [IdCardController::class, 'downloadSinglePdf'])->name('idcards.pdf');
    Route::get('/employee-id-cards/bulk-sheet/pdf', [IdCardController::class, 'downloadBulkSheetPdf'])->name('idcards.bulk.pdf');
    Route::post('/employee-id-cards/{employee}/reissue', [IdCardController::class, 'reissue'])->name('idcards.reissue');

    // Operations - Projects & Tasks
    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::post('/projects', [ProjectController::class, 'storeProject'])->name('projects.store');
    Route::get('/projects/{project}', [ProjectController::class, 'showProject'])->name('projects.show');
    Route::put('/projects/{project}', [ProjectController::class, 'updateProject'])->name('projects.update');

    Route::get('/tasks/kanban', [ProjectController::class, 'kanban'])->name('tasks.kanban');
    Route::post('/tasks', [ProjectController::class, 'storeTask'])->name('tasks.store');
    Route::patch('/tasks/{task}/status', [ProjectController::class, 'updateTaskStatus'])->name('tasks.status');

    // Operations - Meetings, Calendar & Announcements
    Route::get('/meetings', [MeetingController::class, 'index'])->name('meetings.index');
    Route::post('/meetings', [MeetingController::class, 'store'])->name('meetings.store');
    Route::put('/meetings/{meeting}', [MeetingController::class, 'update'])->name('meetings.update');

    Route::get('/calendar', [MeetingController::class, 'masterCalendar'])->name('calendar.index');

    Route::get('/announcements', [AnnouncementController::class, 'index'])->name('announcements.index');
    Route::post('/announcements', [AnnouncementController::class, 'store'])->name('announcements.store');
    Route::delete('/announcements/{announcement}', [AnnouncementController::class, 'destroy'])->name('announcements.destroy');

    // Finance (Separate from Marketplace)
    Route::get('/finance', [FinanceController::class, 'dashboard'])->name('finance.dashboard');
    Route::get('/finance/income/export-xlsx', [FinanceController::class, 'downloadIncomeReportXlsx'])->name('finance.income.report.xlsx');
    Route::get('/finance/income', [FinanceController::class, 'incomeIndex'])->name('finance.income');
    Route::post('/finance/income', [FinanceController::class, 'storeIncome'])->name('finance.income.store');
    Route::get('/finance/expenses', [FinanceController::class, 'expenseIndex'])->name('finance.expenses');
    Route::post('/finance/expenses', [FinanceController::class, 'storeExpense'])->name('finance.expenses.store');
    Route::get('/finance/expenses/report-pdf', [FinanceController::class, 'downloadExpenseReportPdf'])->name('finance.expenses.report.pdf');
    Route::get('/finance/expenses/report', [FinanceController::class, 'showExpenseReport'])->name('finance.expenses.report');
    Route::get('/finance/expenses/report-xlsx', [FinanceController::class, 'downloadExpenseReportXlsx'])->name('finance.expenses.report.xlsx');
    Route::get('/finance/statements', [FinanceController::class, 'statements'])->name('finance.statements');
    Route::get('/finance/statements/pdf', [FinanceController::class, 'downloadStatementPdf'])->name('finance.statements.pdf');
    Route::get('/finance/statements/preview', [FinanceController::class, 'showStatement'])->name('finance.statements.preview');
    Route::get('/finance/statements/xlsx', [FinanceController::class, 'downloadStatementXlsx'])->name('finance.statements.xlsx');
    Route::get('/finance/categories', [FinanceController::class, 'categories'])->name('finance.categories');
    Route::post('/finance/categories', [FinanceController::class, 'storeCategory'])->name('finance.categories.store');

    // Office Management
    Route::get('/assets', [AssetController::class, 'index'])->name('assets.index');
    Route::post('/assets', [AssetController::class, 'store'])->name('assets.store');
    Route::put('/assets/{asset}', [AssetController::class, 'update'])->name('assets.update');
    Route::post('/assets/{asset}/maintenance', [AssetController::class, 'storeMaintenance'])->name('assets.maintenance.store');

    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
    Route::get('/inventory/export-xlsx', [InventoryController::class, 'downloadXlsx'])->name('inventory.export.xlsx');
    Route::post('/inventory', [InventoryController::class, 'store'])->name('inventory.store');
    Route::put('/inventory/{inventoryItem}', [InventoryController::class, 'update'])->name('inventory.update');
    Route::post('/inventory/{inventoryItem}/adjust', [InventoryController::class, 'stockAdjustment'])->name('inventory.adjust');

    Route::get('/suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::post('/suppliers', [SupplierController::class, 'store'])->name('suppliers.store');
    Route::put('/suppliers/{supplier}', [SupplierController::class, 'update'])->name('suppliers.update');

    // Documents & Physical Document Archives
    Route::get('/documents', [DocumentController::class, 'index'])->name('documents.index');
    Route::post('/documents', [DocumentController::class, 'store'])->name('documents.store');
    Route::get('/documents/{document}/preview', [DocumentController::class, 'preview'])->name('documents.preview');
    Route::get('/documents/{document}/download', [DocumentController::class, 'download'])->name('documents.download');
    Route::delete('/documents/{document}', [DocumentController::class, 'destroy'])->name('documents.destroy');

    // Official Employee Document Generation & Handling
    Route::get('/employee-documents/{document}/download', [EmployeeDocumentController::class, 'download'])->name('employee-documents.download');
    Route::get('/employee-documents/{document}/preview', [EmployeeDocumentController::class, 'preview'])->name('employee-documents.preview');
    Route::post('/employee-documents/{employee}/regenerate/{type}', [EmployeeDocumentController::class, 'regenerate'])->name('employee-documents.regenerate');
    Route::patch('/employee-documents/{document}/status', [EmployeeDocumentController::class, 'updateStatus'])->name('employee-documents.status');
    Route::post('/employee-documents/{document}/update-details', [EmployeeDocumentController::class, 'updateDetails'])->name('employee-documents.update-details');
    Route::post('/employee-documents/{document}/upload-signed', [EmployeeDocumentController::class, 'uploadScannedCopy'])->name('employee-documents.upload-signed');

    // Document Templates Management (Registration Form, Employment Bond, Custom)
    Route::get('/document-templates', [DocumentTemplateController::class, 'index'])->name('document-templates.index');
    Route::get('/document-templates/create', [DocumentTemplateController::class, 'create'])->name('document-templates.create');
    Route::post('/document-templates', [DocumentTemplateController::class, 'store'])->name('document-templates.store');
    Route::get('/document-templates/{document_template}/edit', [DocumentTemplateController::class, 'edit'])->name('document-templates.edit');
    Route::put('/document-templates/{document_template}', [DocumentTemplateController::class, 'update'])->name('document-templates.update');
    Route::post('/document-templates/{document_template}/duplicate', [DocumentTemplateController::class, 'duplicate'])->name('document-templates.duplicate');
    Route::patch('/document-templates/{document_template}/toggle-status', [DocumentTemplateController::class, 'toggleStatus'])->name('document-templates.toggle-status');
    Route::get('/document-templates/{document_template}/versions', [DocumentTemplateController::class, 'versions'])->name('document-templates.versions');
    Route::post('/document-templates/{document_template}/versions/{version}/restore', [DocumentTemplateController::class, 'restoreVersion'])->name('document-templates.restore-version');
    Route::get('/document-templates/{document_template}/preview-pdf', [DocumentTemplateController::class, 'renderLivePdf'])->name('document-templates.preview-pdf');
    Route::post('/document-templates/{document_template}/preview-pdf/live', [DocumentTemplateController::class, 'renderDraftPdf'])->name('document-templates.preview-pdf.live');
    Route::delete('/document-templates/{document_template}', [DocumentTemplateController::class, 'destroy'])->name('document-templates.destroy');

    // Reports
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/reports/{type}', [ReportController::class, 'show'])->name('reports.show');
    Route::get('/reports/{type}/pdf', [ReportController::class, 'downloadPdf'])->name('reports.pdf');
    Route::get('/reports/{type}/xlsx', [ReportController::class, 'downloadXlsx'])->name('reports.xlsx');

    // System
    Route::get('/company-settings', [CompanySettingController::class, 'index'])->name('settings.index');
    Route::post('/company-settings', [CompanySettingController::class, 'update'])->name('settings.update');
    Route::put('/company-settings', [CompanySettingController::class, 'update'])->name('settings.update.put');
    Route::post('/company-settings/backup', [CompanySettingController::class, 'createBackup'])->name('settings.backup.create');
    Route::get('/company-settings/backup/{filename}', [CompanySettingController::class, 'downloadBackup'])->name('settings.backup.download');

    Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit.index');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read.all');

    // Website Management Module
    Route::prefix('website-management')->name('website.')->group(function () {
        Route::get('/dashboard', [WebsiteDashboardController::class, 'index'])
            ->middleware('permission:website.view')
            ->name('dashboard');

        // Homepage, About, Solutions Sections
        Route::middleware('permission:website.content.manage')->group(function () {
            Route::get('/homepage', [WebsiteSectionController::class, 'homepage'])->name('homepage');
            Route::get('/about', [WebsiteSectionController::class, 'about'])->name('about');
            Route::get('/solutions', [WebsiteSectionController::class, 'solutions'])->name('solutions');
            Route::post('/sections/{section}', [WebsiteSectionController::class, 'update'])->name('sections.update');

            // Testimonials
            Route::get('/testimonials', [WebsiteTestimonialController::class, 'index'])->name('testimonials');
            Route::post('/testimonials', [WebsiteTestimonialController::class, 'store'])->name('testimonials.store');
            Route::post('/testimonials/{testimonial}', [WebsiteTestimonialController::class, 'update'])->name('testimonials.update');
            Route::delete('/testimonials/{testimonial}', [WebsiteTestimonialController::class, 'destroy'])->name('testimonials.destroy');

            // Media Library
            Route::get('/media', [WebsiteMediaController::class, 'index'])->name('media');
            Route::post('/media', [WebsiteMediaController::class, 'store'])->name('media.store');
            Route::put('/media/{media}', [WebsiteMediaController::class, 'update'])->name('media.update');
            Route::delete('/media/{media}', [WebsiteMediaController::class, 'destroy'])->name('media.destroy');

            // Navigation
            Route::get('/navigation', [WebsiteNavigationController::class, 'index'])->name('navigation');
            Route::post('/navigation', [WebsiteNavigationController::class, 'store'])->name('navigation.store');
            Route::put('/navigation/{navItem}', [WebsiteNavigationController::class, 'update'])->name('navigation.update');
            Route::delete('/navigation/{navItem}', [WebsiteNavigationController::class, 'destroy'])->name('navigation.destroy');
            Route::post('/navigation/{navItem}/reorder', [WebsiteNavigationController::class, 'reorder'])->name('navigation.reorder');

            // Newsletter
            Route::get('/newsletter', [WebsiteNewsletterController::class, 'index'])->name('newsletter');
            Route::patch('/newsletter/{subscriber}/toggle', [WebsiteNewsletterController::class, 'toggleStatus'])->name('newsletter.toggle');
            Route::put('/newsletter/{subscriber}/toggle', [WebsiteNewsletterController::class, 'toggleStatus'])->name('newsletter.toggle.put');
            Route::delete('/newsletter/{subscriber}', [WebsiteNewsletterController::class, 'destroy'])->name('newsletter.destroy');
            Route::post('/newsletter/bulk-delete', [WebsiteNewsletterController::class, 'bulkDelete'])->name('newsletter.bulk-delete');
            Route::get('/newsletter/export-csv', [WebsiteNewsletterController::class, 'exportCsv'])->name('newsletter.export');
        });

        // Services Management
        Route::middleware('permission:website.services.manage')->group(function () {
            Route::get('/services', [WebsiteServiceController::class, 'index'])->name('services');
            Route::post('/services', [WebsiteServiceController::class, 'store'])->name('services.store');
            Route::post('/services/{service}', [WebsiteServiceController::class, 'update'])->name('services.update');
            Route::delete('/services/{service}', [WebsiteServiceController::class, 'destroy'])->name('services.destroy');
        });

        // Portfolio Management
        Route::middleware('permission:website.portfolio.manage')->group(function () {
            Route::get('/portfolio', [WebsitePortfolioController::class, 'index'])->name('portfolio');
            Route::post('/portfolio', [WebsitePortfolioController::class, 'store'])->name('portfolio.store');
            Route::post('/portfolio/{portfolioProject}', [WebsitePortfolioController::class, 'update'])->name('portfolio.update');
            Route::delete('/portfolio/{portfolioProject}', [WebsitePortfolioController::class, 'destroy'])->name('portfolio.destroy');
        });

        // Blog Management
        Route::middleware('permission:website.blog.manage')->group(function () {
            Route::get('/blog', [WebsiteBlogController::class, 'index'])->name('blog');
            Route::post('/blog/posts', [WebsiteBlogController::class, 'storePost'])->name('blog.posts.store');
            Route::post('/blog/posts/{post}', [WebsiteBlogController::class, 'updatePost'])->name('blog.posts.update');
            Route::delete('/blog/posts/{post}', [WebsiteBlogController::class, 'destroyPost'])->name('blog.posts.destroy');
            Route::post('/blog/categories', [WebsiteBlogController::class, 'storeCategory'])->name('blog.categories.store');
            Route::delete('/blog/categories/{category}', [WebsiteBlogController::class, 'destroyCategory'])->name('blog.categories.destroy');
        });

        // Enquiries Management
        Route::get('/enquiries', [WebsiteEnquiryController::class, 'index'])
            ->middleware('permission:website.enquiries.view')
            ->name('enquiries');
        Route::get('/enquiries/export-csv', [WebsiteEnquiryController::class, 'exportCsv'])
            ->middleware('permission:website.enquiries.view')
            ->name('enquiries.export');
        Route::middleware('permission:website.enquiries.manage')->group(function () {
            Route::put('/enquiries/{enquiry}', [WebsiteEnquiryController::class, 'update'])->name('enquiries.update');
            Route::post('/enquiries/{enquiry}/notes', [WebsiteEnquiryController::class, 'addNote'])->name('enquiries.notes.store');
            Route::post('/enquiries/{enquiry}/convert-project', [WebsiteEnquiryController::class, 'convertToProject'])->name('enquiries.convert');
        });

        // Career Management
        Route::middleware('permission:website.career.manage')->group(function () {
            Route::get('/careers', [WebsiteCareerController::class, 'index'])->name('careers');
            Route::post('/careers/jobs', [WebsiteCareerController::class, 'storeJob'])->name('careers.jobs.store');
            Route::put('/careers/jobs/{job}', [WebsiteCareerController::class, 'updateJob'])->name('careers.jobs.update');
            Route::delete('/careers/jobs/{job}', [WebsiteCareerController::class, 'destroyJob'])->name('careers.jobs.destroy');
            Route::put('/careers/applications/{application}', [WebsiteCareerController::class, 'updateApplication'])->name('careers.applications.update');
            Route::get('/careers/applications/{application}/cv', [WebsiteCareerController::class, 'downloadCv'])->name('careers.applications.cv');
        });

        // SEO Management
        Route::middleware('permission:website.seo.manage')->group(function () {
            Route::get('/seo', [WebsiteSeoController::class, 'index'])->name('seo');
            Route::post('/seo', [WebsiteSeoController::class, 'store'])->name('seo.store');
            Route::post('/seo/{seoPage}', [WebsiteSeoController::class, 'update'])->name('seo.update');
        });

        // Contact Info & Website Settings
        Route::middleware('permission:website.settings.manage')->group(function () {
            Route::get('/contact-info', [WebsiteSettingController::class, 'contactInfo'])->name('contact-info');
            Route::post('/contact-info', [WebsiteSettingController::class, 'update'])->name('contact-info.update');
            Route::get('/settings', [WebsiteSettingController::class, 'settings'])->name('settings');
            Route::post('/settings', [WebsiteSettingController::class, 'update'])->name('settings.update');
        });
    });

    // Training Institute Module
    Route::prefix('training')->name('training.')->middleware('permission:training.view')->group(function () {
        Route::get('/dashboard', [TrainingController::class, 'dashboard'])->name('dashboard');

        Route::middleware('permission:training.courses.manage')->group(function () {
            Route::get('/courses', [TrainingController::class, 'courses'])->name('courses');
            Route::post('/courses', [TrainingController::class, 'storeCourse'])->name('courses.store');
            Route::put('/courses/{course}', [TrainingController::class, 'updateCourse'])->name('courses.update');
            Route::post('/courses/{course}/duplicate', [TrainingController::class, 'duplicateCourse'])->name('courses.duplicate');
            Route::post('/courses/{course}/archive', [TrainingController::class, 'archiveCourse'])->name('courses.archive');
            Route::delete('/courses/{course}', [TrainingController::class, 'deleteCourse'])->name('courses.destroy');
            Route::match(['get', 'post'], '/categories', [TrainingController::class, 'categories'])->name('categories');
        });

        Route::middleware('permission:training.students.manage')->group(function () {
            Route::get('/students', [TrainingController::class, 'students'])->name('students');
            Route::post('/students', [TrainingController::class, 'storeStudent'])->name('students.store');
        });

        Route::middleware('permission:training.admissions.manage')->group(function () {
            Route::get('/inquiries', [TrainingController::class, 'inquiries'])->name('inquiries');
            Route::post('/inquiries', [TrainingController::class, 'storeInquiry'])->name('inquiries.store');
            Route::get('/admissions', [TrainingController::class, 'admissions'])->name('admissions');
            Route::post('/admissions', [TrainingController::class, 'storeAdmission'])->name('admissions.store');
        });

        Route::middleware('permission:training.batches.manage')->group(function () {
            Route::get('/batches', [TrainingController::class, 'batches'])->name('batches');
            Route::post('/batches', [TrainingController::class, 'storeBatch'])->name('batches.store');
        });

        Route::middleware('permission:training.attendance.manage')->group(function () {
            Route::get('/attendance', [TrainingController::class, 'attendance'])->name('attendance');
            Route::post('/sessions', [TrainingController::class, 'storeSession'])->name('sessions.store');
            Route::post('/sessions/{session}/attendance', [TrainingController::class, 'markAttendance'])->name('sessions.attendance');
        });

        Route::middleware('permission:training.fees.manage')->group(function () {
            Route::get('/fees', [TrainingController::class, 'fees'])->name('fees');
            Route::post('/enrollments/{enrollment}/payments', [TrainingController::class, 'recordPayment'])->name('payments.store');
        });

        Route::middleware('permission:training.exams.manage')->group(function () {
            Route::get('/examinations', [TrainingController::class, 'examinations'])->name('examinations');
            Route::post('/examinations', [TrainingController::class, 'storeExamination'])->name('examinations.store');
            Route::post('/examinations/{examination}/results', [TrainingController::class, 'storeResult'])->name('examinations.results.store');
            Route::post('/examinations/{examination}/publish', [TrainingController::class, 'publishResults'])->name('examinations.publish');
        });

        Route::middleware('permission:training.certificates.manage')->group(function () {
            Route::get('/certificates', [TrainingController::class, 'certificates'])->name('certificates');
            Route::post('/certificates', [TrainingController::class, 'issueCertificate'])->name('certificates.issue');
            Route::post('/certificates/{certificate}/revoke', [TrainingController::class, 'revokeCertificate'])->name('certificates.revoke');
        });

        Route::middleware('permission:training.settings.manage')->group(function () {
            Route::match(['get', 'post', 'put'], '/settings', [TrainingController::class, 'settings'])->name('settings');
        });

        Route::get('/syllabus', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.courses.manage')->name('syllabus');
        Route::get('/instructors', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.batches.manage')->name('instructors');
        Route::get('/schedules', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.attendance.manage')->name('schedules');
        Route::get('/lessons', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.batches.manage')->name('lessons');
        Route::get('/documents', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.students.manage')->name('documents');
        Route::get('/reports', [TrainingController::class, 'placeholder'])
            ->middleware('permission:training.reports.view')->name('reports');
    });
});
