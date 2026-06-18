# Phase 9A: AI Draft Review Design

Phase 9A turns the Phase 8A crawler POC, Phase 8B AI extraction POC, and Phase 8C manual review cost POC into a system design for AI-assisted Tool draft review.

This phase is documentation and design only. It does not create database migrations, does not write Tool records, does not build admin pages, does not add Worker/BullMQ, and does not publish anything automatically.

## Goals

- Define how AI extraction results become reviewable Tool draft candidates.
- Define the manual review queue, state machine, permissions, audit trail, and risk controls.
- Define field mapping from AI output to `Tool`, `ToolContent`, `ToolFaq`, `SeoMeta`, `Category`, and `Tag`.
- Decide whether to reuse `ToolSubmission` or introduce an AI-specific draft model.
- Define the smallest safe Phase 9B implementation scope.

## Boundaries

Phase 9A allows:

- Data flow design.
- Data model option comparison.
- Field mapping rules.
- Category and tag confirmation rules.
- Admin review UI specification.
- API draft design.
- Permission, audit, idempotency, duplicate, and rollback design.

Phase 9A forbids:

- Database migrations or new production tables.
- Worker, BullMQ, QueueModule, scheduled jobs, or a formal crawling system.
- Admin page implementation.
- Real AI calls or new webpage crawling.
- Creating Tool drafts or writing Tool records.
- Automatic publishing.
- API keys, raw AI responses, raw input text, prompt originals, or third-party long-form website text.

## Deliverables

- [data-flow.md](data-flow.md)
- [data-model-options.md](data-model-options.md)
- [field-mapping-spec.md](field-mapping-spec.md)
- [review-state-machine.md](review-state-machine.md)
- [admin-ui-spec.md](admin-ui-spec.md)
- [api-design.md](api-design.md)
- [permission-audit-spec.md](permission-audit-spec.md)
- [risk-control-spec.md](risk-control-spec.md)
- [phase-9a-conclusion.md](phase-9a-conclusion.md)

## Recommendation

Use a dedicated AI draft model in the next implementation phase, tentatively named `AiExtractionDraft`, with field-level review metadata stored in JSON for the first minimal implementation. Do not reuse `ToolSubmission` as the primary AI draft table.

`ToolSubmission` should still be used as a reference for review ergonomics and conversion patterns, but it is shaped for human-submitted tools and lacks the AI-specific evidence, model, confidence, risk, and field-review metadata needed for safe operation.

