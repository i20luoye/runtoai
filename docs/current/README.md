# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 9B1 已完成：实现 AiExtractionDraft 最小数据承接、Phase 8B parsed JSON 手动导入、后台 AI Draft 列表/详情和审核状态流转。该阶段不创建 Tool 草稿、不自动发布、不做 Worker/BullMQ。

## Active Roadmap

1. Phase 9B2: Approve reviewed AI Draft as Tool draft (Not yet entered)
2. Later Phase 9: Worker / BullMQ / crawling system only after the minimal review loop is proven (Not yet entered)

## Current Phase 9B1 Status

Phase 9B1 已完成：实现 AiExtractionDraft 最小数据承接、Phase 8B parsed JSON 手动导入、后台 AI Draft 列表/详情和审核状态流转。该阶段不创建 Tool 草稿、不自动发布、不做 Worker/BullMQ。

Phase 9B1 includes:

- `AiExtractionDraftStatus` enum and `AiExtractionDraft` model.
- Manual import script for Phase 8B Round 3 parsed JSON.
- Admin APIs for listing, detail, review notes, and status transitions.
- Admin pages `/admin/ai-drafts` and `/admin/ai-drafts/[id]`.
- AdminLog writes for status transitions.
- Tests for state transitions, import mapping, e2e route protection, list shape, and invalid transitions.

Phase 9B1 explicitly does not create Tool records, does not create Tool drafts, does not write ToolContent/ToolFaq/SeoMeta, does not implement approve-as-tool-draft, does not call AI, does not crawl pages, does not run Worker/BullMQ, and does not automatically publish.

## Current Phase 9A Status

Phase 9A 已完成设计：明确 AI 提取结果应先进入人工审核草稿队列，pricing / FAQ / category / tag 必须人工确认，不自动发布。建议后续进入 Phase 9B：AI Draft Review Minimal Implementation，而不是直接开发完整 Worker / BullMQ 自动采集系统。

Phase 9A 只完成设计文档，没有写数据库 migration、没有新增正式数据表、没有创建 Tool、没有开发后台页面、没有开发 Worker/BullMQ、没有自动采集、没有自动发布。

Design documents:

- `docs/current/phase-9a-ai-draft-review-design/README.md`
- `docs/current/phase-9a-ai-draft-review-design/data-flow.md`
- `docs/current/phase-9a-ai-draft-review-design/data-model-options.md`
- `docs/current/phase-9a-ai-draft-review-design/field-mapping-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/review-state-machine.md`
- `docs/current/phase-9a-ai-draft-review-design/admin-ui-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/api-design.md`
- `docs/current/phase-9a-ai-draft-review-design/permission-audit-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/risk-control-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/phase-9a-conclusion.md`

## Current Phase 8C Status

Phase 8C 已完成人工审核成本 POC。基于 5 个样本的 POC 估算，AI 提取结果可能将单工具人工整理时间从约 25 分钟降低到约 6 分钟，约节省 70%~80% 的录入整理时间；该结论仍需更多样本和真实运营流程验证。建议进入 Phase 9A：AI 提取结果草稿化与人工审核队列设计。Phase 9A 不应直接开发完整 Worker / BullMQ / 自动采集系统，应优先设计 ToolSubmission 草稿承接、字段映射、分类标签人工确认、审核状态流转和最小后台审核入口。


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
