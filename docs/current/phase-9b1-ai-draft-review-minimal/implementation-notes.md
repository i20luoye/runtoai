# Implementation Notes

## Prisma Model

Phase 9B1 adds a minimal `AiExtractionDraft` model for AI extraction review queue storage.

Key fields:

- source metadata: `sourceType`, `sourceName`, `sourceUrl`
- AI metadata: `aiProvider`, `aiModel`, `promptVersion`, `aiConfidenceScore`, `aiManualEditLevel`
- review metadata: `humanManualEditLevel`, `draftReadiness`, `reviewNotes`, `reviewedById`, `reviewedAt`
- structured JSON: `aiResult`, `fieldReviews`, `riskFlags`, `uncertainFields`, `lowInfoReasons`
- state: `status`

The model deliberately has no Tool foreign key and no conversion field in Phase 9B1, because this phase does not create Tool drafts.

## Status Machine

Implemented transitions:

```text
pending_review -> in_review
pending_review -> rejected
pending_review -> duplicate
pending_review -> blocked_risk

in_review -> needs_rewrite
in_review -> rejected
in_review -> duplicate
in_review -> blocked_risk
in_review -> pending_review

needs_rewrite -> in_review
needs_rewrite -> rejected

blocked_risk -> rejected
duplicate -> rejected
```

Illegal transitions return `400`.

## API

The API follows the existing admin module pattern:

- `AdminAuthGuard`
- `RolesGuard`
- `@Roles('editor', 'admin', 'super_admin')` for reads and note updates
- `@Roles('admin', 'super_admin')` for status transitions

Status transition APIs write `AdminLog` with previous status, next status, draft ID, admin ID, and review note metadata.

## Admin UI

The admin UI includes:

- list filters by keyword and status;
- pagination;
- table columns for source, status, confidence, edit level, readiness, risk flags, and created time;
- detail page with metadata, review notes, transition buttons, AI result JSON, field reviews, risk flags, and uncertain fields.

There is no active "save as Tool draft" button. The detail page shows a disabled Phase 9B2 note.

## Why No Tool Draft Creation

Phase 9B1 validates the data承接 and human review queue first. Creating Tool drafts requires additional mapping rules for pricing, FAQ, category, tag, duplicate checks, and conversion idempotency. That belongs in Phase 9B2.

## Why No Worker/BullMQ

The smallest safe next step is manual import and manual review. Worker/BullMQ would increase input volume before the review loop is proven. Queue automation should wait until the admin review workflow is stable.

