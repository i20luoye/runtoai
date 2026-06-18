# Data Model Options

## Current Reality

RunToAI currently has:

- `Tool`, `ToolContent`, `ToolFaq`, `SeoMeta`, `Category`, `Tag`.
- `ToolSubmission` for user-submitted tools.
- `AdminLog` for admin audit events.

`ToolSubmission` supports a lightweight user submission flow:

- name, slug, websiteUrl, logoUrl, tagline, description.
- pricingType, one category, tagIds.
- submitter fields and adminNote.
- status: `pending`, `reviewing`, `approved`, `rejected`, `converted`, `archived`.

It does not store AI extraction details such as model, promptVersion, source snapshot metadata, confidenceScore, riskFlags, uncertainFields, token usage, field review decisions, or structured mappings for `ToolContent`, `ToolFaq`, and `SeoMeta`.

## Option A: Reuse ToolSubmission

### Benefits

- No new table in the first implementation.
- Faster to prototype because admin submission list and conversion patterns already exist.
- User submissions and AI draft candidates could share some review UI concepts.
- Existing `convertToTool` behavior already creates a `Tool` with `status = draft`.

### Risks

- Human submissions and AI extraction results become mixed in the same queue.
- AI output has more fields than `ToolSubmission` can represent.
- Field review status would be forced into `adminNote` or overloaded fields.
- It would be hard to audit model quality, prompt versions, confidence, risk, and manual edit cost.
- Category support is too narrow because `ToolSubmission` has one `categoryId`, while Tool supports many categories and AI suggests multiple categories.
- FAQ and SEO mapping have no natural storage.
- Later migration away from overloaded submission rows would be messy.

### When It Is Acceptable

Only use `ToolSubmission` as an emergency bridge if Phase 9B must demonstrate a same-day manual import without schema changes. Even then:

- Mark source clearly in `submitterNote` or `adminNote`.
- Do not store raw AI response or raw page text.
- Do not approve directly to published.
- Plan a migration to an AI-specific table before any batch workflow.

## Option B: Add AiExtractionDraft / AiReviewItem

### Benefits

- AI source is explicit and separate from human submissions.
- Can store model, provider, promptVersion, schemaVersion, confidenceScore, manualEditLevel, riskFlags, uncertainFields, token usage, and extraction timing.
- Can store structured AI output and field-level review decisions without overloading text fields.
- Better fit for future Worker/BullMQ without requiring Phase 9A or Phase 9B to build queues.
- Easier quality analytics: acceptance rate by field, average review time, rejection reason, duplicate rate.
- Safer idempotency through `convertedToolId` and explicit conversion status.

### Risks

- Requires a migration in Phase 9B or later.
- Requires new admin endpoints and pages.
- Requires explicit conversion from AI draft to Tool draft.
- Slightly more upfront design work.

## Recommended Design

Recommend Option B: introduce a dedicated AI draft model in Phase 9B minimal implementation.

Suggested first-pass model shape, design only:

```text
AiExtractionDraft
- id
- sourceUrl
- sourceType
- sourceTitle
- provider
- model
- promptVersion
- schemaVersion
- aiOutputJson
- mappedDraftJson
- fieldReviewJson
- confidenceScore
- manualEditLevel
- draftReadiness
- riskFlags
- uncertainFields
- status
- assignedAdminId
- reviewedByAdminId
- reviewStartedAt
- reviewedAt
- convertedToolId
- duplicateToolId
- rejectReason
- duplicateReason
- adminNote
- createdAt
- updatedAt
```

Optional future split:

```text
AiReviewItem
- id
- draftId
- fieldName
- aiValue
- reviewedValue
- decision
- editLevel
- required
- confirmedByAdminId
- confirmedAt
```

For Phase 9B minimal implementation, a single `AiExtractionDraft` table with JSON fields is enough. Split `AiReviewItem` only after the review UI and analytics need first-class field rows.

## Relationship To ToolSubmission

Do not reuse `ToolSubmission` as the primary AI draft table.

Reuse its patterns:

- duplicate check before conversion.
- conversion creates `Tool.status = draft`.
- `convertedToolId` prevents repeated conversion.
- admin-only guarded endpoints.

Keep the user-submission flow clean and separate from AI extraction review.

