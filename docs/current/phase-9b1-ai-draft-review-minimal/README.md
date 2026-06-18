# Phase 9B1: AI Draft Review Minimal Implementation

Phase 9B1 implements the smallest usable AI Draft review queue for RunToAI.

This phase lets Phase 8B Round 3 parsed JSON be manually imported into `AiExtractionDraft`, then reviewed in the admin console through a minimal list/detail workflow and status machine.

## Implemented Scope

- Added `AiExtractionDraftStatus` enum.
- Added `AiExtractionDraft` Prisma model and migration.
- Added admin AI Draft backend module.
- Added manual Phase 8B POC import script.
- Added `/admin/ai-drafts` list page.
- Added `/admin/ai-drafts/[id]` detail page.
- Added review notes and status transition actions.
- Added Admin Guard/Roles Guard protection.
- Added AdminLog writes for status transitions.
- Added service, import builder, and e2e tests.

## Explicit Boundaries

Phase 9B1 does not:

- create `Tool`;
- create Tool drafts;
- write `ToolContent`;
- write `ToolFaq`;
- write `SeoMeta`;
- implement `approve-as-tool-draft`;
- automatically publish anything;
- call AI;
- crawl or re-crawl webpages;
- add Worker, BullMQ, QueueModule, scheduled jobs, or an automatic crawling system.

## Admin Pages

- `/admin/ai-drafts`
- `/admin/ai-drafts/[id]`

The detail page intentionally shows a disabled note for Tool draft conversion. That action belongs to Phase 9B2.

## Backend APIs

- `GET /api/admin/ai-drafts`
- `GET /api/admin/ai-drafts/:id`
- `PATCH /api/admin/ai-drafts/:id`
- `POST /api/admin/ai-drafts/:id/start-review`
- `POST /api/admin/ai-drafts/:id/needs-rewrite`
- `POST /api/admin/ai-drafts/:id/reject`
- `POST /api/admin/ai-drafts/:id/mark-duplicate`
- `POST /api/admin/ai-drafts/:id/block-risk`
- `POST /api/admin/ai-drafts/:id/return-to-pending`

