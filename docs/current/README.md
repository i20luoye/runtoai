# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 7 is complete; preparing for Phase 8 (AI extraction POC)

## Active Roadmap

1. Phase 8: AI extraction POC
2. Phase 9: Worker + BullMQ + crawling system

## Completed Stages & Features

### Phase 7: User Submissions V0 (Frontend Submissions & Admin Review Workflows)
- **Database Schema**: Introduced `ToolSubmissionStatus` and `ToolSubmission` model with proper index, categories, and tools relationships.
- **Public Submissions API**: Exposed `POST /api/submissions` for guest tool submissions, with URL validation, submitter email verification, and hidden honeypot spam protection.
- **Admin Review & Conversion API**: Added admin endpoints to list, view, update, archive, and convert submissions to tool drafts. Implemented automatic incremental slug resolution and soft-archiving.
- **UI Pages**: Built the public `/submit` tool submission form and the admin-only review management views at `/admin/submissions` and `/admin/submissions/[id]`.

### Phase 6: GEO Pages V0 & llms.txt
- **Core Models**: Introduced `GeoPage`, `GeoPageTool` (including recommendations and reason descriptions), and `GeoPageFaq` to the database schema.
- **Public & Admin APIs**: Full suite of RESTful controllers to support GEO page queries, page lists, and editing workflows.
- **UI Management**: Completed frontend directory templates at `/geo` and detail pages at `/geo/[slug]`. Created CRUD forms in `/admin/geo-pages` for content editors.
- **AI Engine Discovery**: Exposed `/llms.txt` and `/llms-full.txt` along with `/sitemap-geo.xml` to enhance generative engine readability.
- **Homepage Scenario Panel**: Added "Find AI Tools by Scenario" navigation section.

### Phase 5: Typesense Search, Sitemap & Robots, and Homepage Optimization
- **Typesense Integration**: Added NestJS module for Typesense search index synchronization and full-text search query handling.
- **Sitemaps & SEO**: Dynamically generated robots.txt and sitemap files (categories, tags, tools, index).
- **Homepage Optimization**: Premium CSS styling matching the design language guidelines, featuring interactive category selectors and advanced search.

## Source Of Truth

Historical DOCX files remain useful as reference material, but future
development should prioritize `docs/current` and the actual codebase state.
When the older documents conflict with implementation reality, update this
folder first and then adjust the code deliberately.

