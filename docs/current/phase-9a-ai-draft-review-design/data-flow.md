# Data Flow

## Target Flow

```text
crawler result / submitted URL
-> AI extraction
-> AI draft
-> manual review
-> Tool draft
-> final publish
```

## Step Details

### 1. Crawler result / submitted URL

Input may come from a future crawler result, a manually supplied URL, or a curated batch imported from a previous POC. Phase 9A does not implement crawling, queues, or URL ingestion.

Required safety rules:

- Only store normalized metadata needed for review.
- Do not commit or expose raw third-party webpage text.
- Keep raw HTML/readable text outside Git and outside public responses.
- Record source URL, fetchedAt, source type, and duplicate-check hints when implemented.

### 2. AI extraction

The AI extraction step transforms bounded input text into structured JSON. Phase 9A does not run AI calls.

Future implementation should record:

- `provider`
- `model`
- `promptVersion`
- `schemaVersion`
- `confidenceScore`
- `manualEditLevel`
- `riskFlags`
- `uncertainFields`
- token usage when available
- duration and failure reason

### 3. AI draft

The AI draft is the first persistent review item. It should preserve the AI output as structured data, plus a proposed mapping preview to current RunToAI models.

AI draft status should start as `ai_extracted` or `pending_review`. It must not create a `Tool` record until an admin explicitly approves it as a Tool draft.

### 4. Manual review

An editor/admin reviews the draft, confirms or edits fields, maps categories and tags, checks pricing, checks FAQ, and records review notes.

Manual review must include:

- Duplicate check against `Tool.websiteUrl`, `Tool.slug`, and active submissions.
- Required field checks.
- Manual confirmation for pricing, FAQ, category, and tag.
- Review lock or assignment to prevent duplicate work.
- Admin audit log for every state-changing action.

### 5. Tool draft

After approval, the system may create a `Tool` with `status = draft`, never `published`.

The conversion should write:

- `Tool`
- `ToolContent`
- optional `ToolFaq` records only for manually approved FAQ items
- `SeoMeta`
- `ToolCategory`
- `ToolTag`

Conversion must be idempotent. Once an AI draft has a `convertedToolId`, repeat conversion should be blocked.

### 6. Final publish

Publishing remains the existing admin Tool workflow. Phase 9A does not change the Tool publish flow.

Before publish, the normal admin Tool editor should still confirm:

- Status is intentionally changed to `published`.
- SEO fields are acceptable.
- pricing, FAQ, category, and tag were reviewed.
- no duplicate or risk block remains.

## Not Implemented In Phase 9A

- Crawling.
- AI calls.
- Database writes.
- Queue processing.
- Admin UI.
- API endpoints.
- Tool creation.
- Automatic publishing.

