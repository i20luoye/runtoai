# API Design Draft

This is a design only. Phase 9A does not implement these endpoints.

All endpoints are under the existing admin auth model:

- `AdminAuthGuard`
- `RolesGuard`
- bearer Admin JWT
- roles: `editor`, `admin`, `super_admin` unless noted

Paths below follow the Nest controller path style used by existing admin modules. If the current global API prefix is applied, frontend callers should use `/api/admin/ai-drafts...`.

## GET /admin/ai-drafts

Purpose: list AI draft review items.

Permissions: `editor`, `admin`, `super_admin`.

Query:

- `q`
- `status`
- `riskFlag`
- `manualEditLevel`
- `assignedTo`
- `page`
- `pageSize`

Response:

```ts
{
  items: AiDraftListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

Key validation:

- page and pageSize must be positive.
- status and manualEditLevel must be known enum values.

Writes Tool: no.

Transaction: no.

Audit log: no for read, optional for export/download.

## GET /admin/ai-drafts/:id

Purpose: return the full AI draft, mapped preview, field review state, and duplicate hints.

Permissions: `editor`, `admin`, `super_admin`.

Response:

```ts
{
  id: string;
  status: AiDraftStatus;
  sourceUrl: string;
  model: string;
  promptVersion: string;
  aiOutput: object;
  mappedDraft: object;
  fieldReview: object;
  duplicateCandidates: DuplicateCandidate[];
  auditTrail: AdminLogSummary[];
}
```

Writes Tool: no.

Transaction: no.

Audit log: no for read.

## POST /admin/ai-drafts/:id/claim

Purpose: claim a pending draft for review and move it to `in_review`.

Permissions: `editor`, `admin`, `super_admin`.

Body:

```ts
{
  expectedStatus?: "pending_review";
}
```

Response: updated draft detail.

Key validation:

- current status must be `pending_review`.
- if already assigned, only admin/super_admin can reassign.

Writes Tool: no.

Transaction: yes, for conditional update and audit log.

Audit log: yes.

## PATCH /admin/ai-drafts/:id

Purpose: save review progress, mapped fields, notes, and status changes that do not convert to Tool.

Permissions: assigned reviewer, `admin`, `super_admin`.

Body:

```ts
{
  mappedDraft?: object;
  fieldReview?: object;
  adminNote?: string;
  status?: "pending_review" | "in_review" | "needs_rewrite" | "blocked_risk";
}
```

Key validation:

- cannot set terminal states through generic patch.
- cannot clear required source or AI output fields.
- must preserve immutable extraction metadata.

Writes Tool: no.

Transaction: yes if status changes or audit log is written.

Audit log: yes for changed fields summary.

## POST /admin/ai-drafts/:id/approve-as-tool-draft

Purpose: convert reviewed AI draft into a `Tool` with `status = draft`.

Permissions: `admin`, `super_admin`; optionally `editor` only if project policy later allows.

Body:

```ts
{
  expectedStatus: "in_review";
  mappedDraft: ReviewedToolDraftInput;
  confirmation: {
    pricingReviewed: true;
    categoryReviewed: true;
    tagsReviewed: true;
    faqReviewed: true;
    duplicateChecked: true;
  };
}
```

Response:

```ts
{
  draftId: string;
  convertedToolId: string;
  toolStatus: "draft";
}
```

Key validation:

- draft is not already converted.
- required fields present: name, slug, websiteUrl, primary category, reviewed overview/tagline.
- slug unique or resolved by reviewer.
- websiteUrl not duplicate against active Tools.
- pricing explicitly reviewed; `unknown` is allowed only if deliberately confirmed.
- FAQ items must be individually confirmed or omitted.
- category and tags must reference existing active records.
- critical risk flags block unless super_admin override exists.
- low confidence threshold blocks unless super_admin override exists.

Writes Tool: yes, but only `Tool.status = draft`.

Transaction: yes. Create Tool, related content, categories, tags, SEO, approved FAQ, update AI draft, write AdminLog.

Audit log: yes.

## POST /admin/ai-drafts/:id/reject

Purpose: reject an AI draft.

Permissions: `editor`, `admin`, `super_admin`.

Body:

```ts
{
  reason: string;
}
```

Key validation:

- reason required.
- converted drafts cannot be rejected without rollback flow.

Writes Tool: no.

Transaction: yes for status update and audit log.

Audit log: yes.

## POST /admin/ai-drafts/:id/mark-duplicate

Purpose: mark a draft as duplicate of an existing Tool, submission, or AI draft.

Permissions: `editor`, `admin`, `super_admin`.

Body:

```ts
{
  duplicateOfType: "tool" | "submission" | "ai_draft";
  duplicateOfId: string;
  reason: string;
}
```

Key validation:

- reason required.
- duplicate target must exist.
- cannot mark as duplicate of itself.

Writes Tool: no.

Transaction: yes for status update and audit log.

Audit log: yes.

## POST /admin/ai-drafts/:id/reopen

Purpose: reopen rejected, duplicate, or blocked items.

Permissions: `admin`, `super_admin`; `super_admin` required for reopening converted linkage issues.

Body:

```ts
{
  reason: string;
  targetStatus: "pending_review";
}
```

Writes Tool: no.

Transaction: yes.

Audit log: yes.
