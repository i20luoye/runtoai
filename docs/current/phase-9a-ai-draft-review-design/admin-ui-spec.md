# Admin UI Specification

This is a design only. Phase 9A does not implement pages.

## Routes

```text
/admin/ai-drafts
/admin/ai-drafts/[id]
```

## List Page: `/admin/ai-drafts`

Purpose: give editors a focused queue of AI-generated draft candidates.

### Columns

- Tool name.
- Source URL.
- `confidenceScore`.
- `riskFlags`.
- `manualEditLevel`.
- `draftReadiness`.
- Status.
- Created time.
- Assigned reviewer.
- Reviewed time.
- Actions.

### Filters

- Keyword: name, slug, source URL.
- Status.
- Risk flag.
- Manual edit level.
- Confidence range.
- Assigned to me.
- Duplicate candidates only.

### Actions

- Open review.
- Claim review.
- Return to queue.
- Mark duplicate.
- Reject.

List actions should never create or publish a Tool. Approval should happen only from the detail page after field review.

### Empty / Error States

- Empty queue: "No AI drafts waiting for review."
- No filter results: clear filters action.
- Error: retry button and request ID where available.

## Detail Page: `/admin/ai-drafts/[id]`

Purpose: review AI output field by field, map it to RunToAI models, and optionally convert it to a Tool draft.

### Layout

- Header: name, status, confidence, risk badges, source URL, model.
- Left column: AI original structured result.
- Main column: mapped Tool draft preview and editable fields.
- Right column: review checklist, risk warnings, actions.

### Required Sections

1. Source summary
   - source URL
   - source type
   - model
   - promptVersion
   - schemaVersion
   - token usage if available
   - extraction duration

2. Field mapping preview
   - AI value
   - proposed target field
   - reviewer value
   - decision: accept, edit, ignore, manual_required
   - edit level: none, low, medium, high

3. Tool draft preview
   - name
   - slug
   - websiteUrl
   - logoUrl
   - tagline/description
   - pricingType
   - content
   - SEO

4. Category and tag confirmation
   - AI category suggestions.
   - fuzzy matched existing categories.
   - required primary category confirmation.
   - optional secondary categories.
   - AI tag suggestions.
   - fuzzy matched existing tags.
   - max 5-8 selected tags.
   - new tag suggestion note only; no automatic creation.

5. Pricing confirmation
   - AI pricingType suggestion.
   - reviewer pricingType selection.
   - pricingSummary editor.
   - warning: "价格信息可能变化，请人工核验官网。"

6. FAQ confirmation
   - FAQ items default unchecked.
   - per-item confirm/edit/delete.
   - one-click delete all FAQ.
   - `needs_review` marker when evidence is weak.

7. Risk and uncertainty
   - riskFlags badges.
   - uncertainFields list.
   - low confidence warning.
   - duplicate warning.

8. Review notes
   - adminNote.
   - reject reason.
   - duplicate reason.
   - rewrite note.

### Detail Actions

- Save review progress.
- Save as Tool draft.
- Mark needs rewrite.
- Reject.
- Mark duplicate.
- Return to queue.

`Save as Tool draft` must create `Tool.status = draft` only. It must never set `published`.

## UI Guardrails

- Disable approve action until required confirmations are complete.
- Show a blocking checklist for pricing, category, tags, required content, and duplicate checks.
- Require a reason for reject, duplicate, blocked risk override, and super_admin override.
- Never show a "Publish" button in AI draft review.

