# Risk Control Specification

## Non-Negotiable Controls

- No automatic publishing.
- AI draft approval creates `Tool.status = draft` only.
- Pricing must be manually confirmed.
- FAQ must be manually confirmed per item.
- Category and tag must be manually mapped to existing records.
- Duplicate check is required before conversion.
- Low confidence blocks approval unless super_admin overrides.
- Critical riskFlags block approval unless super_admin overrides.
- Every state change writes an audit log.

## Pricing Controls

Rules:

- AI may suggest `pricingType`.
- If AI says `unknown`, keep `unknown` unless reviewer verifies otherwise.
- If AI says `free`, `freemium`, or `paid`, reviewer must confirm.
- `pricingSummary` is reference only and must be checked against official pricing pages.
- UI warning: "价格信息可能变化，请人工核验官网。"

Blocking cases:

- pricing is not reviewed.
- AI suggests `free` but source evidence is weak.
- `pricingSummary` contains specific prices without reviewer confirmation.

## FAQ Controls

Rules:

- AI FAQ is draft-only.
- FAQ items are unchecked by default.
- Each FAQ requires confirm/edit/delete.
- Reviewer can delete all FAQ in one action.
- FAQ without source evidence should be marked `needs_review` and not converted.

Blocking cases:

- unreviewed FAQ selected for conversion.
- FAQ contains unsupported policy, pricing, availability, or guarantee claims.

## Category And Tag Controls

Rules:

- AI can only suggest category/tag names.
- System may fuzzy-match existing records.
- Reviewer must select existing active categories and tags.
- Main category is required.
- Tags should be limited to 5-8.
- No automatic category or tag creation.

Blocking cases:

- no category selected.
- selected inactive category/tag.
- too many tags selected without admin override.

## Duplicate Controls

Check before approval:

- exact slug match.
- exact website URL match.
- normalized domain/path match.
- similar name match.
- active ToolSubmission match.
- active AI draft match.

If duplicate is found:

- show candidates in review UI.
- require reviewer to mark duplicate or explicitly continue with reason.
- super_admin required for continuing against high-confidence duplicate match.

## Low Confidence Controls

Recommended thresholds:

- `confidenceScore >= 75`: normal review.
- `60 <= confidenceScore < 75`: require admin review and checklist completion.
- `confidenceScore < 60`: block approval unless super_admin overrides.

Manual edit level:

- `low`: normal queue.
- `medium`: normal queue with required field checklist.
- `high`: default to `needs_rewrite` or `blocked_risk`.

## Risk Flag Controls

Critical flags:

- `pricing_unclear` with non-unknown pricing selected.
- `possible_hallucination`.
- `source_invalid`.
- `duplicate_likely`.
- `unsafe_claim`.

Critical flags must be resolved or explicitly overridden by super_admin.

Non-critical flags:

- `low_info`
- `translation_needed`
- `tag_mapping_unclear`

Non-critical flags should remain visible in the review checklist.

## Audit And Idempotency

- Conversion must be transactionally idempotent.
- `convertedToolId` prevents duplicate Tool creation.
- State transition should check current status.
- AdminLog should record action, actor, status change, reason, and changed field summary.

## Rollback Controls

If a wrong Tool draft was created:

- keep the AI draft record.
- archive or edit the Tool through existing admin flow.
- record rollback reason in AdminLog.
- only super_admin may clear or alter conversion linkage.

