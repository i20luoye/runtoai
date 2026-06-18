# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 8B is in progress. Dry-run, the first live run, the second prompt-calibration live run, and the third AI input-builder live run are complete. RunToAI has not entered Phase 8C or Phase 9.

## Active Roadmap

1. Phase 8B: AI Extraction POC live-run validation, prompt calibration, token/cost review, field quality review, confidence score review, and manual edit effort review.
2. Phase 8C: Data ingestion and admin review panel, only after live AI extraction quality is stable enough.
3. Phase 9: Worker + BullMQ + crawling system, only after ingestion/review workflows are validated.

## Current Phase 8B Status

Phase 8B 正在进行中：已完成 dry-run、第一轮 live run、第二轮 Prompt 校准 live run，并新增 AI 输入构建器进行第三轮验证。尚未进入 Phase 8C / Phase 9。

Current completed Phase 8B work:

- Zod schema for structured AI extraction output.
- Prompt template with strict anti-fabrication rules.
- OpenAI-compatible AI client.
- Dry-run path with mock data validation.
- First live run using a real model against Claude, Cursor, and ElevenLabs.
- Prompt/evaluator calibration and Round 2 live run.
- AI input builder with lowInfoMode and Round 3 live run.
- Draft PR #4 remains open and must stay Draft until quality is reviewed.

Current Phase 8B limitations:

- AI results must not be written into the database.
- AI results must not create Tool drafts automatically.
- AI results must not be published automatically.
- Prompt, raw AI response, raw input text, third-party long-form website text, `.env`, and API keys must not be committed.

## Completed Stages & Features

### Phase 8A: Crawler Tool Evaluation & Scraping POC

- Evaluated mature crawlers and selected a local POC stack based on Crawlee, Cheerio, Mozilla Readability, and Playwright fallback.
- Implemented URL safety checks, SSRF protections, fetch timeout, and response size limits.
- Ran a 20-site local crawl POC and produced summaries.
- Raw scraped third-party website text and HTML are ignored by Git.

### Phase 7: User Submissions V0

- Added `ToolSubmissionStatus` and `ToolSubmission`.
- Added public submission API and admin review/conversion APIs.
- Built `/submit`, `/admin/submissions`, and `/admin/submissions/[id]`.

### Phase 6: GEO Pages V0 & llms.txt

- Added GEO page models and APIs.
- Built public GEO directory/detail pages and admin GEO management pages.
- Exposed `/llms.txt`, `/llms-full.txt`, and GEO sitemap support.

### Phase 5: Typesense Search, Sitemap & Robots, and Homepage Optimization

- Added Typesense search integration.
- Added robots and sitemap generation.
- Improved homepage search and scenario navigation.

## Source Of Truth

Historical DOCX files remain useful as reference material, but future development should prioritize `docs/current` and the actual codebase state. When older documents conflict with implementation reality, update this folder first and then adjust the code deliberately.
