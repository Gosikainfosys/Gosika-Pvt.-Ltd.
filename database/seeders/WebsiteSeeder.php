<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\JobPosting;
use App\Models\PortfolioProject;
use App\Models\User;
use App\Models\WebsiteNavItem;
use App\Models\WebsiteSection;
use App\Models\WebsiteSeoPage;
use App\Models\WebsiteService;
use App\Models\WebsiteSetting;
use App\Models\WebsiteTestimonial;
use Illuminate\Database\Seeder;

class WebsiteSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Website Settings
        WebsiteSetting::current();

        // 2. Website Sections
        $sections = [
            [
                'section_key' => 'hero',
                'page' => 'home',
                'badge_text' => 'Innovating Today, Empowering Tomorrow',
                'title' => 'Grow Your Business Further With Digital Solutions',
                'title_ne' => 'डिजिटल समाधानबाट तपाईको व्यवसायलाई अझैं अगाडि बढाऔं ।',
                'subtitle' => 'Gosika Infosys Pvt. Ltd. makes your business smart and effective through cutting-edge technology and reliable services.',
                'description' => 'Gosika Infosys Pvt. Ltd. ले नवीनतम प्रविधि र भरपर्दो सेवामार्फत तपाईको व्यवसायलाई स्मार्ट र प्रभावकारी बनाउँछ ।',
                'primary_cta_text' => 'हाम्रो सेवाहरू हेर्नुहोस्',
                'primary_cta_url' => '/services',
                'secondary_cta_text' => 'हाम्रो बारेमा जान्नुहोस्',
                'secondary_cta_url' => '/about',
                'background_image' => '/images/hero-bg.jpg',
                'mascot_image' => null,
                'is_visible' => true,
                'display_order' => 1,
            ],
            [
                'section_key' => 'services_header',
                'page' => 'home',
                'badge_text' => 'Our Services',
                'title' => 'Comprehensive IT Solutions for Your Business',
                'description' => 'Tailored software, web, mobile, cloud, and ERP solutions built for modern enterprises in Nepal.',
                'is_visible' => true,
                'display_order' => 2,
            ],
            [
                'section_key' => 'how_we_work',
                'page' => 'home',
                'badge_text' => 'How We Work',
                'title' => 'Enjoy seamless service with our easy steps!',
                'description' => 'From idea to implementation, we make your digital journey simple and hassle-free.',
                'primary_cta_text' => 'Get Started Today',
                'primary_cta_url' => '/contact?type=start_project',
                'content_json' => [
                    'steps' => [
                        [
                            'step_number' => '1',
                            'title' => 'Share Your Idea',
                            'description' => 'Tell us about your requirements.',
                            'icon' => 'MessageSquare',
                        ],
                        [
                            'step_number' => '2',
                            'title' => 'Get a Solution',
                            'description' => 'We design the best solution for you.',
                            'icon' => 'Settings',
                        ],
                        [
                            'step_number' => '3',
                            'title' => 'Grow Together',
                            'description' => 'Launch and scale your business.',
                            'icon' => 'Rocket',
                        ],
                    ],
                ],
                'is_visible' => true,
                'display_order' => 3,
            ],
            [
                'section_key' => 'testimonials_header',
                'page' => 'home',
                'badge_text' => 'What Our Clients Say',
                'title' => 'Trusted by Businesses Across Nepal',
                'description' => 'See how organizations across Nepal accelerate growth with Gosika Infosys.',
                'is_visible' => true,
                'display_order' => 4,
            ],
            [
                'section_key' => 'blogs_header',
                'page' => 'home',
                'badge_text' => 'Our Latest & Popular Blogs',
                'title' => 'Insights, Tips & Updates',
                'description' => 'Explore technology insights, ERP best practices, and product updates.',
                'content_json' => [
                    'post_count' => 3,
                    'sort_order' => 'latest',
                ],
                'is_visible' => true,
                'display_order' => 5,
            ],
            [
                'section_key' => 'connect_with_us',
                'page' => 'home',
                'title' => 'Connect with Us',
                'description' => "Have a project in mind? Let's discuss how we can help you.",
                'primary_cta_text' => 'Subscribe',
                'primary_cta_url' => '/contact',
                'is_visible' => true,
                'display_order' => 6,
            ],
            [
                'section_key' => 'about_story',
                'page' => 'about',
                'badge_text' => 'About Gosika Infosys',
                'title' => 'Building Reliable Digital Infrastructure for Nepal',
                'subtitle' => 'Innovating Today, Empowering Tomorrow',
                'description' => 'Gosika Infosys Pvt. Ltd. is a full-service software engineering and IT consulting company based in Nepal. We partner with growing enterprises, educational institutions, and retail networks to modernize operations through custom software, cloud infrastructure, and Gosika ERP.',
                'content_json' => [
                    'mission' => 'To empower Nepali businesses with intuitive, scalable, and affordable digital systems.',
                    'vision' => 'To be Nepal’s most trusted technology partner for enterprise transformation.',
                    'stats' => [
                        ['label' => 'Projects Delivered', 'value' => '120+'],
                        ['label' => 'Active Enterprise Clients', 'value' => '65+'],
                        ['label' => 'Years of Excellence', 'value' => '6+'],
                        ['label' => 'Support Availability', 'value' => '24/7'],
                    ],
                ],
                'is_visible' => true,
                'display_order' => 1,
            ],
            [
                'section_key' => 'solutions_overview',
                'page' => 'solutions',
                'badge_text' => 'Industry Solutions',
                'title' => 'Purpose-Built Digital Platforms',
                'description' => 'Ready-to-deploy and customizable platforms engineered for high-growth sectors in Nepal.',
                'content_json' => [
                    'solutions' => [
                        [
                            'title' => 'Gosika ERP Suite',
                            'tag' => 'Enterprise',
                            'description' => 'Unified HR, Payroll, Attendance, Inventory, Finance, and Project Management in one cloud platform.',
                            'highlights' => ['HR & Payroll Automation', 'Multi-branch Inventory', 'Financial Statements & VAT'],
                        ],
                        [
                            'title' => 'Campus & School Management',
                            'tag' => 'Education',
                            'description' => 'Complete academic lifecycle from admissions and fee billing to online exams and parent portals.',
                            'highlights' => ['Student Information System', 'Fee & Accounting', 'Exam & Result Portal'],
                        ],
                        [
                            'title' => 'Retail & POS Cloud',
                            'tag' => 'Commerce',
                            'description' => 'Fast billing, barcode inventory, supplier tracking, and real-time sales analytics.',
                            'highlights' => ['Offline-ready POS', 'Stock Alerts', 'Multi-warehouse Sync'],
                        ],
                        [
                            'title' => 'Custom Enterprise Portals',
                            'tag' => 'Bespoke',
                            'description' => 'Tailored web and mobile portals integrated with payment gateways like eSewa, Khalti, and ConnectIPS.',
                            'highlights' => ['Payment Gateway Integration', 'Role-based Access', 'REST & Webhook APIs'],
                        ],
                    ],
                ],
                'is_visible' => true,
                'display_order' => 1,
            ],
        ];

        foreach ($sections as $section) {
            WebsiteSection::updateOrCreate(
                ['section_key' => $section['section_key']],
                $section
            );
        }

        // 3. Services
        $services = [
            [
                'title' => 'Custom Software Development',
                'slug' => 'custom-software-development',
                'short_description' => 'Bespoke desktop and cloud applications engineered around your exact business workflows.',
                'detailed_description' => 'We design, architect, and build secure custom software tailored to your operational processes, eliminating manual spreadsheets and disconnected tools.',
                'features' => ['Domain-driven architecture', 'Automated reporting & PDF generation', 'Role-based security', 'Long-term maintenance'],
                'benefits' => ['100% tailored to your workflow', 'Full data ownership', 'Seamless scaling'],
                'icon' => 'Code2',
                'icon_bg' => '#FFF0E8',
                'icon_color' => '#FF5500',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 1,
            ],
            [
                'title' => 'Web Application Development',
                'slug' => 'web-application-development',
                'short_description' => 'Fast, responsive, SEO-friendly web platforms and e-commerce portals built with modern frameworks.',
                'detailed_description' => 'From corporate websites to complex SaaS dashboards, our web engineering team builds high-performance applications using Laravel, React, and modern cloud tooling.',
                'features' => ['Responsive mobile-first UI', 'Payment gateway integration', 'High-speed caching', 'SEO optimization'],
                'benefits' => ['Higher customer conversion', 'Zero downtime deployments', 'Cross-device compatibility'],
                'icon' => 'Globe',
                'icon_bg' => '#EFF6FF',
                'icon_color' => '#2563EB',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 2,
            ],
            [
                'title' => 'Mobile App Development',
                'slug' => 'mobile-app-development',
                'short_description' => 'Native and cross-platform Android & iOS applications for customers and field teams.',
                'detailed_description' => 'Engage your users on the go with intuitive mobile apps featuring offline sync, push notifications, and biometric security.',
                'features' => ['iOS & Android support', 'Offline data sync', 'Push notifications', 'Clean Material & Cupertino UI'],
                'benefits' => ['Direct customer engagement', 'Faster field operations', 'Unified backend API'],
                'icon' => 'Smartphone',
                'icon_bg' => '#ECFDF5',
                'icon_color' => '#059669',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 3,
            ],
            [
                'title' => 'Cloud Solutions',
                'slug' => 'cloud-solutions',
                'short_description' => 'Reliable cloud hosting, server migration, automated backups, and DevOps monitoring.',
                'detailed_description' => 'Modernize your infrastructure with managed cloud deployments, SSL automation, database replication, and 24/7 uptime monitoring.',
                'features' => ['Cloud migration', 'Automated daily backups', 'CI/CD pipelines', 'Security hardening'],
                'benefits' => ['99.9% uptime reliability', 'Predictable infrastructure cost', 'Disaster recovery readiness'],
                'icon' => 'CloudUpload',
                'icon_bg' => '#F5F3FF',
                'icon_color' => '#7C3AED',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 4,
            ],
            [
                'title' => 'IT Consulting & Support',
                'slug' => 'it-consulting-and-support',
                'short_description' => 'Strategic technology advisory, system audits, and dedicated technical support teams.',
                'detailed_description' => 'Our senior architects help you choose the right technology stack, audit security, and keep your business systems running smoothly.',
                'features' => ['IT strategy & roadmap', 'Security & performance audits', 'Dedicated SLA support', 'Staff training'],
                'benefits' => ['Reduced IT risk', 'Faster problem resolution', 'Aligned tech investments'],
                'icon' => 'Headset',
                'icon_bg' => '#FFFBEB',
                'icon_color' => '#D97706',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 5,
            ],
            [
                'title' => 'ERP & Business Management Solutions',
                'slug' => 'erp-business-management-solutions',
                'short_description' => 'Integrated HR, payroll, finance, inventory, and project management powered by Gosika ERP.',
                'detailed_description' => 'Streamline every department in one unified system with real-time dashboards, Nepali fiscal year compliance, and automated payroll.',
                'features' => ['HR, Attendance & Payroll', 'Income & Expense Accounting', 'Inventory & Asset Tracking', 'Project Kanban'],
                'benefits' => ['Single source of truth', '50% faster reporting', 'Complete audit trail'],
                'icon' => 'TrendingUp',
                'icon_bg' => '#ECFEFF',
                'icon_color' => '#0891B2',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 6,
            ],
        ];

        foreach ($services as $service) {
            WebsiteService::updateOrCreate(['slug' => $service['slug']], $service);
        }

        // 4. Testimonials
        $testimonials = [
            [
                'client_name' => 'Ramesh Lamichhane',
                'designation' => 'CEO',
                'company' => 'ABC Traders',
                'content' => 'Gosika Infosys has been our technology partner for years. Their support and solutions are truly outstanding.',
                'rating' => 5,
                'is_published' => true,
                'display_order' => 1,
            ],
            [
                'client_name' => 'Sanu Thapa',
                'designation' => 'Manager',
                'company' => 'Sunrise College',
                'content' => 'Professional, innovative and highly reliable. Gosika ERP has transformed our business operations.',
                'rating' => 5,
                'is_published' => true,
                'display_order' => 2,
            ],
            [
                'client_name' => 'Dipesh Karki',
                'designation' => 'Director',
                'company' => 'Tech Nepal',
                'content' => 'Excellent service and dedicated team. Highly recommended for any IT solution.',
                'rating' => 5,
                'is_published' => true,
                'display_order' => 3,
            ],
        ];

        foreach ($testimonials as $t) {
            WebsiteTestimonial::firstOrCreate(
                ['client_name' => $t['client_name'], 'company' => $t['company']],
                $t
            );
        }

        // 5. Blog Categories & Posts
        $catErp = BlogCategory::firstOrCreate(['slug' => 'erp-systems'], ['name' => 'ERP & Automation', 'description' => 'Enterprise resource planning insights']);
        $catMobile = BlogCategory::firstOrCreate(['slug' => 'mobile-development'], ['name' => 'Mobile Apps', 'description' => 'Mobile engineering trends']);
        $catAdvisory = BlogCategory::firstOrCreate(['slug' => 'it-strategy'], ['name' => 'IT Strategy', 'description' => 'Technology leadership guides']);

        $authorId = User::first()?->id;

        $posts = [
            [
                'blog_category_id' => $catErp->id,
                'author_id' => $authorId,
                'title' => 'Why ERP is Essential for Modern Businesses?',
                'slug' => 'why-erp-is-essential-for-modern-businesses',
                'excerpt' => 'Discover how unifying HR, payroll, finance, and inventory into a single ERP eliminates bottlenecks and accelerates growth.',
                'content' => "<p>Modern businesses in Nepal are scaling faster than ever, yet many still rely on disconnected spreadsheets for attendance, payroll, and accounting. An integrated Enterprise Resource Planning (ERP) platform brings every department onto a single source of truth.</p><h3>Key Benefits of Gosika ERP</h3><ul><li>Real-time financial visibility across branches</li><li>Automated monthly payroll and tax calculations</li><li>Centralized document and asset tracking</li></ul><p>By automating repetitive administrative work, leadership teams can focus on customer satisfaction and strategic expansion.</p>",
                'tags' => ['ERP', 'Automation', 'Nepal Business'],
                'status' => 'published',
                'published_at' => now()->subDays(9),
                'is_featured' => true,
                'is_popular' => true,
            ],
            [
                'blog_category_id' => $catMobile->id,
                'author_id' => $authorId,
                'title' => 'Top 5 Mobile App Trends in 2026',
                'slug' => 'top-5-mobile-app-trends-in-2026',
                'excerpt' => 'From AI-assisted workflows to offline-first architecture, explore what defines winning mobile apps this year.',
                'content' => "<p>Mobile-first experiences continue to dominate customer engagement across South Asia. In 2026, users expect instant responsiveness even on intermittent networks.</p><h3>What Matters Most</h3><ol><li>Offline-first data synchronization</li><li>Biometric authentication & instant QR payments</li><li>Lightweight cross-platform performance</li></ol>",
                'tags' => ['Mobile', 'Trends', '2026'],
                'status' => 'published',
                'published_at' => now()->subDays(13),
                'is_featured' => true,
                'is_popular' => true,
            ],
            [
                'blog_category_id' => $catAdvisory->id,
                'author_id' => $authorId,
                'title' => 'How to Choose the Right Software Development Partner',
                'slug' => 'how-to-choose-the-right-software-development-partner',
                'excerpt' => 'A practical checklist for evaluating technical depth, post-launch support, and long-term reliability.',
                'content' => "<p>Selecting a software vendor is a long-term partnership decision. Beyond initial pricing, evaluate code quality, security practices, and local support responsiveness.</p><p>At Gosika Infosys Pvt. Ltd., we emphasize transparent milestones, clean architecture, and dedicated post-launch SLAs.</p>",
                'tags' => ['Software', 'Consulting', 'Guide'],
                'status' => 'published',
                'published_at' => now()->subDays(19),
                'is_featured' => false,
                'is_popular' => true,
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::updateOrCreate(['slug' => $post['slug']], $post);
        }

        // 6. Portfolio Projects
        $portfolio = [
            [
                'project_name' => 'Gosika Enterprise OMS & ERP',
                'slug' => 'gosika-enterprise-oms-erp',
                'client_name' => 'Gosika Group',
                'category' => 'ERP & Business Systems',
                'description' => 'End-to-end office management platform covering HR, Payroll, ID Cards, Finance, Inventory, and Project Kanban.',
                'technologies' => ['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind CSS'],
                'project_url' => 'https://gosika.com.np',
                'completion_date' => now()->subMonths(1)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 1,
            ],
            [
                'project_name' => 'Sunrise Academic Portal',
                'slug' => 'sunrise-academic-portal',
                'client_name' => 'Sunrise College',
                'category' => 'Education Tech',
                'description' => 'Unified student portal, fee billing, and digital attendance system serving 2,500+ students.',
                'technologies' => ['Laravel', 'React', 'MySQL', 'REST API'],
                'completion_date' => now()->subMonths(3)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 2,
            ],
            [
                'project_name' => 'ABC Traders Multi-Branch POS',
                'slug' => 'abc-traders-multi-branch-pos',
                'client_name' => 'ABC Traders',
                'category' => 'Retail & Commerce',
                'description' => 'Real-time inventory sync, barcode billing, and supplier ledger system across 5 retail outlets.',
                'technologies' => ['Laravel', 'Vue/React', 'Cloud Sync'],
                'completion_date' => now()->subMonths(5)->toDateString(),
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 3,
            ],
        ];

        foreach ($portfolio as $item) {
            PortfolioProject::updateOrCreate(['slug' => $item['slug']], $item);
        }

        // 7. Job Postings
        $jobs = [
            [
                'title' => 'Full Stack Laravel & React Developer',
                'slug' => 'full-stack-laravel-react-developer',
                'department_name' => 'Engineering',
                'employment_type' => 'full_time',
                'location' => 'Morang / Kathmandu, Nepal',
                'salary_range' => 'NPR 60,000 - 110,000 / month',
                'description' => 'We are looking for an experienced Full Stack Developer proficient in Laravel and React to build scalable enterprise modules and client applications.',
                'requirements' => "2+ years experience with Laravel & PHP 8+\nStrong command of React, Inertia.js, and Tailwind CSS\nExperience with REST APIs and relational databases",
                'application_deadline' => now()->addMonths(2)->toDateString(),
                'status' => 'open',
            ],
            [
                'title' => 'UI/UX Product Designer',
                'slug' => 'ui-ux-product-designer',
                'department_name' => 'Design',
                'employment_type' => 'full_time',
                'location' => 'Morang, Nepal (Hybrid)',
                'salary_range' => 'NPR 45,000 - 80,000 / month',
                'description' => 'Design clean, modern web interfaces, design systems, and mobile experiences for Gosika Infosys products.',
                'requirements' => "Proficiency in Figma and modern design systems\nStrong portfolio of web/mobile UI projects\nUnderstanding of responsive accessibility",
                'application_deadline' => now()->addMonths(2)->toDateString(),
                'status' => 'open',
            ],
        ];

        foreach ($jobs as $job) {
            JobPosting::updateOrCreate(['slug' => $job['slug']], $job);
        }

        // 8. Navigation Items
        if (WebsiteNavItem::count() === 0) {
            $headerItems = [
                ['location' => 'header', 'label' => 'Home', 'url' => '/', 'display_order' => 1],
                ['location' => 'header', 'label' => 'About', 'url' => '/about', 'display_order' => 2],
                ['location' => 'header', 'label' => 'Services', 'url' => '/services', 'display_order' => 3],
                ['location' => 'header', 'label' => 'Solutions', 'url' => '/solutions', 'display_order' => 4],
                ['location' => 'header', 'label' => 'Portfolio', 'url' => '/portfolio', 'display_order' => 5],
                ['location' => 'header', 'label' => 'Blog', 'url' => '/blog', 'display_order' => 6],
                ['location' => 'header', 'label' => 'Careers', 'url' => '/careers', 'display_order' => 7],
                ['location' => 'header', 'label' => 'Contact', 'url' => '/contact', 'display_order' => 8],
            ];
            foreach ($headerItems as $item) {
                WebsiteNavItem::create($item);
            }
        }

        // 9. SEO Pages
        $seoPages = [
            ['page_key' => 'home', 'page_title' => 'Home', 'seo_title' => 'Gosika Infosys Pvt. Ltd. | Comprehensive IT Solutions & ERP in Nepal', 'meta_description' => 'Gosika Infosys Pvt. Ltd. delivers custom software, web & mobile apps, cloud solutions, and Gosika ERP for businesses across Nepal.'],
            ['page_key' => 'about', 'page_title' => 'About Us', 'seo_title' => 'About Us | Gosika Infosys Pvt. Ltd.', 'meta_description' => 'Learn about Gosika Infosys Pvt. Ltd., our mission, vision, and technology team in Nepal.'],
            ['page_key' => 'services', 'page_title' => 'Services', 'seo_title' => 'Our Services | Gosika Infosys Pvt. Ltd.', 'meta_description' => 'Explore custom software, web development, mobile apps, cloud solutions, IT consulting, and ERP services.'],
            ['page_key' => 'solutions', 'page_title' => 'Solutions', 'seo_title' => 'Enterprise Solutions | Gosika Infosys Pvt. Ltd.', 'meta_description' => 'Industry-ready ERP, Education, Retail POS, and custom enterprise platforms.'],
            ['page_key' => 'portfolio', 'page_title' => 'Portfolio', 'seo_title' => 'Our Work & Portfolio | Gosika Infosys Pvt. Ltd.', 'meta_description' => 'See real digital products and enterprise platforms delivered by Gosika Infosys.'],
            ['page_key' => 'blog', 'page_title' => 'Blog', 'seo_title' => 'Insights, Tips & Updates | Gosika Infosys Blog', 'meta_description' => 'Read the latest technology insights, ERP guides, and company updates from Gosika Infosys.'],
            ['page_key' => 'careers', 'page_title' => 'Careers', 'seo_title' => 'Careers | Join Gosika Infosys Pvt. Ltd.', 'meta_description' => 'Explore open software engineering, design, and operations roles at Gosika Infosys.'],
            ['page_key' => 'contact', 'page_title' => 'Contact Us', 'seo_title' => 'Contact & Get a Quote | Gosika Infosys Pvt. Ltd.', 'meta_description' => 'Reach out to Gosika Infosys Pvt. Ltd. for a project quote, demo, or IT consultation.'],
        ];

        foreach ($seoPages as $seo) {
            WebsiteSeoPage::updateOrCreate(['page_key' => $seo['page_key']], $seo);
        }
    }
}
