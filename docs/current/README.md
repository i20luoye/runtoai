# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 6 is complete; preparing for Phase 7 (User Submissions)

## Active Roadmap

1. Phase 7: User submissions (Frontend submission forms + admin review workflows)
2. Phase 8: AI extraction POC
3. Phase 9: Worker + BullMQ + crawling system

## Completed Stages & Features

### Phase 5: Typesense Search, Sitemap & Robots, and Homepage Optimization
- **Typesense Integration**: Added NestJS module for Typesense search index synchronization and full-text search query handling.
- **Sitemaps & SEO**: Dynamically generated robots.txt and sitemap files (categories, tags, tools, index).
- **Homepage Optimization**: Premium CSS styling matching the design language guidelines, featuring interactive category selectors and advanced search.

### Phase 6: GEO Pages V0 & llms.txt
- **Core Models**: Introduced `GeoPage`, `GeoPageTool` (including recommendations and reason descriptions), and `GeoPageFaq` to the database schema.
- **Public & Admin APIs**: Full suite of RESTful controllers to support GEO page queries, page lists, and editing workflows.
- **UI Management**: Completed frontend directory templates at `/geo` and detail pages at `/geo/[slug]`. Created CRUD forms in `/admin/geo-pages` for content editors.
- **AI Engine Discovery**: Exposed `/llms.txt` and `/llms-full.txt` along with `/sitemap-geo.xml` to enhance generative engine readability.
- **Homepage Scenario Panel**: Added "Find AI Tools by Scenario" navigation section.

## Source Of Truth

Historical DOCX files remain useful as reference material, but future
development should prioritize `docs/current` and the actual codebase state.
When the older documents conflict with implementation reality, update this
folder first and then adjust the code deliberately.

