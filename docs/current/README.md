# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 8B AI Extraction POC scaffolding / dry-run completed.

## Active Roadmap

1. Phase 8B Live Run: configure API Key, run real model extraction, and evaluate token cost, field quality, confidence scores, and manual edit effort.
2. Phase 8C: Data Ingestion and Admin Review Panel, only after live AI extraction quality is validated.
3. Phase 9: Worker + BullMQ + crawling system, only after ingestion/review workflows are validated.

## Completed Stages & Features

### Phase 8B: AI Extraction POC scaffolding / dry-run
- **Status**: Phase 8B 已完成 AI 提取 POC 脚手架与 dry-run 验证；真实模型调用、token 成本、字段质量和人工修改量评估待配置 API Key 后继续执行。
- **Schema Validation**: Created Zod Schema defining target output fields matching DB model, pricing types, confidence scores, risk flags, and FAQs.
- **Strict Prompts**: Engineered prompts with safety rules to prevent price fabrication, English/Chinese-support hallucination, and marketing exaggerations.
- **Client & Loader**: Developed lightweight Native Fetch Client calling OpenAI-compatible completions API, loading denoised txt results from Phase 8A.
- **Evaluation & Reporting**: Validated mock dry-run output and report generation. Real AI extraction quality validation is pending API key configuration and live model run.

### Phase 8A: Crawler Tool Evaluation & Scraping POC
- **Tool Evaluation**: Evaluated mature crawlers. Recommended Apify Crawlee + Cheerio + Mozilla Readability + Playwright fallback.
- **Licensing Compliance**: Confirmed MIT/Apache-2.0 direct dependencies (`crawlee`, `cheerio`, `@mozilla/readability`, `jsdom`, `@types/jsdom`). Firecrawl excluded from codebase due to AGPL-3.0 license.
- **URL Safety & SSRF**: Implemented strict HTTP/HTTPS protocol validation, IP loopback/private range blocking, cloud metadata IP protection, fetch timeout, and response size limits.
- **Local Scraping POC**: Successfully conducted a 20-site local crawl POC and saved summaries containing metrics, statuses, and quality assessments.
- **Privacy & Compliance**: Cleared all scraped third-party website raw text and html files from Git tracking.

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

