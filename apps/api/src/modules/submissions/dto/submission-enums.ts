export const SUBMISSION_STATUSES = [
  'pending',
  'reviewing',
  'approved',
  'rejected',
  'converted',
  'archived',
] as const;

export type ToolSubmissionStatusDto = (typeof SUBMISSION_STATUSES)[number];
