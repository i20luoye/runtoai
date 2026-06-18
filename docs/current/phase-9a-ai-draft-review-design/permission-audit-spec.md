# Permission And Audit Specification

## Roles

Existing admin roles are used:

- `editor`
- `admin`
- `super_admin`

## Permission Matrix

| Action | editor | admin | super_admin |
|---|---:|---:|---:|
| View AI draft queue | yes | yes | yes |
| View AI draft detail | yes | yes | yes |
| Claim review | yes | yes | yes |
| Edit mapped draft fields | assigned only | yes | yes |
| Save review notes | assigned only | yes | yes |
| Mark needs rewrite | yes | yes | yes |
| Reject | yes | yes | yes |
| Mark duplicate | yes | yes | yes |
| Approve as Tool draft | no by default | yes | yes |
| Override critical risk | no | no | yes |
| Override low confidence | no | no | yes |
| Reopen rejected/duplicate | no | yes | yes |
| Roll back converted linkage | no | no | yes |

## Audit Events

Every state-changing action should write an `AdminLog` record.

Recommended `AdminLog` fields:

- `adminId`
- `action`
- `entityType = "ai_extraction_draft"`
- `entityId`
- `metadata`
- `ipAddress`
- `userAgent`

Recommended metadata:

```json
{
  "previousStatus": "pending_review",
  "nextStatus": "in_review",
  "changedFields": ["status", "assignedAdminId"],
  "reason": "claim review",
  "riskOverride": false,
  "duplicateOfType": null,
  "duplicateOfId": null
}
```

## Field Change Logging

Do not store huge raw values in AdminLog. Store compact summaries:

- field name
- decision
- edit level
- old hash or short preview
- new hash or short preview

For sensitive or long text fields, store:

- length before/after
- changed boolean
- optional first 80-character preview if it is reviewer-authored, not raw third-party text

## Reject Reasons

Reject requires a reason. Suggested reason categories:

- not_ai_tool
- insufficient_info
- unsafe_or_policy_risk
- low_quality_source
- duplicate
- irrelevant_to_runtoai
- other

Store category plus free-form note.

## Duplicate Reasons

Duplicate requires:

- duplicate target type: `tool`, `submission`, or `ai_draft`.
- duplicate target ID.
- reason note.

Duplicate detection should compare:

- normalized website URL.
- slug.
- name similarity.
- root domain.

## Mis-Publish Prevention

- AI draft approval can only create `Tool.status = draft`.
- AI draft review UI must not expose publish controls.
- Existing Tool publish remains a separate admin action.
- Converted Tool should carry admin note or internal metadata indicating AI-assisted origin, if a future internal field is added.
- Publishing a Tool that originated from AI draft should require normal Tool editor confirmation.

## Rollback Design

If an approval was wrong:

- Do not delete the AI draft.
- Archive or edit the created Tool through existing Tool admin flow.
- Keep `convertedToolId` for traceability.
- Use super_admin-only rollback metadata if the linkage itself needs correction.

