# Review State Machine

## States

| State | Meaning | Who Can Operate | Next States | Publish Allowed |
|---|---|---|---|---|
| `ai_extracted` | AI output exists and passed schema, but no reviewer has accepted it into the queue. | system, admin | `pending_review`, `blocked_risk`, `duplicate`, `rejected` | No |
| `pending_review` | Ready for human review. | editor, admin, super_admin | `in_review`, `duplicate`, `rejected`, `blocked_risk` | No |
| `in_review` | A reviewer has claimed or opened the item. | assigned editor/admin, admin, super_admin | `pending_review`, `needs_rewrite`, `approved_as_tool_draft`, `rejected`, `duplicate`, `blocked_risk` | No |
| `needs_rewrite` | AI output is not usable enough; requires manual rewrite or later re-extraction. | editor, admin, super_admin | `pending_review`, `in_review`, `rejected` | No |
| `blocked_risk` | Critical risk flag, low confidence, invalid source, possible hallucination, or unresolved pricing/category issue. | admin, super_admin | `in_review`, `rejected`, `duplicate` | No |
| `approved_as_tool_draft` | Approved and converted into a `Tool` with `status = draft`. | admin, super_admin | terminal, optional rollback marker | No direct publish |
| `rejected` | Not suitable for RunToAI or insufficient evidence. | editor, admin, super_admin | terminal, or `pending_review` by admin reopen | No |
| `duplicate` | Existing Tool or active draft/submission already covers it. | editor, admin, super_admin | terminal, or `pending_review` by admin reopen | No |

## Required Transitions

```text
ai_extracted -> pending_review
ai_extracted -> blocked_risk
pending_review -> in_review
pending_review -> duplicate
pending_review -> rejected
in_review -> pending_review
in_review -> needs_rewrite
in_review -> approved_as_tool_draft
in_review -> rejected
in_review -> duplicate
in_review -> blocked_risk
needs_rewrite -> pending_review
needs_rewrite -> rejected
blocked_risk -> in_review
blocked_risk -> rejected
blocked_risk -> duplicate
```

## Super Admin Required

Require `super_admin` for:

- Overriding a critical risk flag.
- Approving a draft when `confidenceScore < 60`.
- Approving a draft with unresolved `pricing_unclear` and a non-`unknown` pricing type.
- Reopening a `rejected` or `duplicate` item.
- Rolling back a converted draft linkage.

## Duplicate Review Protection

Use these protections in Phase 9B implementation:

- `assignedAdminId` and `reviewStartedAt` claim a draft.
- A draft can only be edited by the assignee, admin, or super_admin while `in_review`.
- Changing status from `pending_review` to `in_review` should be conditional on the current status still being `pending_review`.
- Conversion checks `convertedToolId IS NULL`.
- Duplicate checks compare normalized website host/path, slug, and name against `Tool`, active `ToolSubmission`, and active AI drafts.

## Review Timestamps

Record:

- `reviewStartedAt` when the item enters `in_review`.
- `reviewedAt` when it becomes `approved_as_tool_draft`, `rejected`, or `duplicate`.
- `reviewedByAdminId` for terminal review states.
- `updatedAt` on every edit.

Every transition should also write an `AdminLog` entry with previous status, next status, actor, reason, and changed fields summary.

