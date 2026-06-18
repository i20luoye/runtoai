# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 8C 已完成人工审核成本 POC：基于 Phase 8B Round 3 的 5 个 AI 提取结果，完成人工审核模拟、字段质量评估、平均审核时间估算和草稿可用性判断。结论：AI 提取结果可作为 Tool 草稿来源，但不得自动发布，pricing / FAQ / category / tag 必须人工审核。尚未进入 Phase 9。

## Active Roadmap

1. Phase 9A: AI 提取结果草稿化与人工审核队列设计 (Not yet entered)
2. Phase 9B: 分布式工作流异步化 (Worker + BullMQ + crawling system) (Not yet entered)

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
