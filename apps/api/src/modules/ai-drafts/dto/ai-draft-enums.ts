export const AI_DRAFT_STATUSES = [
  'pending_review',
  'in_review',
  'needs_rewrite',
  'rejected',
  'duplicate',
  'blocked_risk',
] as const;

export type AiDraftStatus = (typeof AI_DRAFT_STATUSES)[number];
