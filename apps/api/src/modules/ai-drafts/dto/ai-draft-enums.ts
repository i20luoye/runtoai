export const AI_DRAFT_STATUSES = [
  'pending_review',
  'in_review',
  'needs_rewrite',
  'rejected',
  'duplicate',
  'blocked_risk',
  'approved_as_tool_draft',
] as const;

export type AiDraftStatus = (typeof AI_DRAFT_STATUSES)[number];
