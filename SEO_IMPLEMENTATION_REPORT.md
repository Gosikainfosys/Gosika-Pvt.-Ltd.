# GOSIKA SEO Implementation Report

Date: 2026-12-17

## Status Summary

- COMPLETED: Audited the Laravel 12 + Inertia/React public website architecture.
- COMPLETED: Improved public metadata and canonical URL handling.
- COMPLETED: Added Organization, WebSite, Service, and Article JSON-LD.
- COMPLETED: Added robots and sitemap routes with private-route exclusions.
- COMPLETED: Added sitemap last-modified values for database-backed published content.
- COMPLETED: Added a custom public Inertia 404 page.
- COMPLETED: Improved public Open Graph and Twitter/X metadata.
- COMPLETED: Rebuilt frontend assets.
- PARTIALLY COMPLETED: Crawlers, content, local SEO, performance, and accessibility require live-deployment validation.
- REQUIRES MANUAL ACTION: Google Search Console, Bing Webmaster Tools, analytics, verification tokens, and Google Business Profile.
- BLOCKED: External Rich Results, PageSpeed, Search Console, and live indexing checks require deployment and authorized third-party access.

## Implementation Details

### Framework and Rendering

- Backend: Laravel 12.
- Frontend: React 19 through Inertia 3.
- Public content is currently delivered through server-rendered Laravel/Inertia shells with React page hydration.
- Administrative routes are protected by authentication middleware.

### Metadata

Public pages now receive:

- Unique title and description values from existing SEO administration fields.
- Canonical URLs based on the requested public route, without query parameters.
- Robots directives.
- Open Graph title, description, image, type, URL, and site name.
- Twitter/X card metadata.

### Structured Data

The public layout emits Organization and WebSite JSON-LD using the stable organization ID:
`https://gosikainfosys.com.np/#organization`.

Service pages emit Service JSON-LD.
Blog detail pages emit Article JSON-LD with verified database publication and modification fields.

No invented ratings, awards, clients, testimonials, or company credentials were added.

### Robots

`/robots.txt` allows public crawling and excludes:

- Login and password-reset routes.
- Email and ID verification routes.
- The dashboard and all known administrative modules.
- Website-management routes.
- Public API endpoints.

The file includes `Sitemap: https://gosikainfosys.com.np/sitemap.xml`.

### Sitemap

`/sitemap.xml` includes:

- The public homepage and primary public pages.
- Published service pages.
- Published blog posts.
- Published portfolio projects.
- Open career listings.

It excludes authentication, dashboard, website-management, private API, and search/filter parameter URLs.
Database-backed entries include actual `updated_at` values. Static pages do not receive invented modification dates.

## Validation

Verified locally:

- `npm run build` succeeds.
- PHP syntax checks pass for the edited controller and exception configuration.
- Public website integration tests: 11 passing checks.
- `robots.txt` returns HTTP 200.
- `sitemap.xml` returns HTTP 200 with XML content.
- Unknown public URLs return HTTP 404 with a custom Inertia Error component.

One existing integration test is blocked in this Windows environment because PHP GD/imagejpeg is unavailable.

## Remaining Manual Tasks

1. Deploy and verify the production domain and HTTPS redirect behavior.
2. Verify the exact legal company name and official contact/address data.
3. Replace placeholder or generic social URLs in website settings with official profiles.
4. Verify official logo and default Open Graph image URLs.
5. Add FAQs only for questions with genuine page content.
6. Enable and validate Inertia SSR if crawl coverage requires server-rendered public content.
7. Run Rich Results Test and Schema Markup Validator on deployed public URLs.
8. Run PageSpeed Insights and Mobile-Friendly testing on production.
9. Submit the sitemap to Google Search Console and Bing Webmaster Tools.
10. Request indexing for important URLs after deployment.
11. Configure GA4 only after company approval and a privacy-policy review.
12. Complete Google Business Profile verification and consistency checks.

## Search Console Setup

1. Open Google Search Console.
2. Add `https://gosikainfosys.com.np/` as a Domain or URL-prefix property.
3. Verify ownership using DNS or an approved HTML/host method.
4. Submit `https://gosikainfosys.com.np/sitemap.xml`.
5. Inspect the homepage, services page, service detail, blog detail, and contact page.
6. Request indexing only for intended indexable URLs.
7. Monitor Coverage, Page indexing, Enhancements, and Core Web Vitals.

## Bing Webmaster Tools Setup

1. Open Bing Webmaster Tools.
2. Add `https://gosikainfosys.com.np/`.
3. Verify ownership using DNS, HTML meta, or another supported method.
4. Submit `https://gosikainfosys.com.np/sitemap.xml`.
5. Use URL Inspection and the IndexNow integration if supported.

## 90-Day Roadmap

### Days 1-30

- Complete production deployment and external validation.
- Verify all public metadata and canonical URLs.
- Submit the sitemap.
- Create or improve the About, Services, Portfolio, and Contact content.
- Remove or redirect any broken public routes found during crawl.

### Days 31-60

- Publish genuine service and portfolio content.
- Add answer-oriented FAQs to relevant pages where the answers are supported.
- Publish two or more original technical or business content articles.
- Obtain and implement official local citations.
- Complete Google Business Profile optimization.

### Days 61-90

- Analyze Search Console queries and crawl/index coverage.
- Improve pages with weak impressions or high query relevance.
- Track actual Core Web Vitals and repair field-data regressions.
- Add genuine, permissioned case studies and testimonials only.
- Review competitor and geographic search intent without creating duplicate city pages.
