import type { PaginatedResponse } from './pagination';

export type AiDraftStatus =
  | 'pending_review'
  | 'in_review'
  | 'needs_rewrite'
  | 'rejected'
  | 'duplicate'
  | 'blocked_risk'
  | 'approved_as_tool_draft';

export type AiDraftListItem = {
  id: string;
  sourceName: string | null;
  sourceUrl: string | null;
  status: AiDraftStatus;
  aiConfidenceScore: number | null;
  aiManualEditLevel: string | null;
  draftReadiness: string | null;
  riskFlags: unknown;
  uncertainFields: unknown;
  approvedToolId: string | null;
  approvedById: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
};

export type AiDraftDetail = AiDraftListItem & {
  sourceType: string;
  aiProvider: string | null;
  aiModel: string | null;
  promptVersion: string | null;
  humanManualEditLevel: string | null;
  aiResult: unknown;
  fieldReviews: unknown;
  lowInfoMode: boolean;
  lowInfoReasons: unknown;
  reviewNotes: string | null;
  reviewedById: string | null;
};

export type PaginatedAiDrafts = PaginatedResponse<AiDraftListItem>;

export type AiDraftListQuery = {
  q?: string;
  status?: AiDraftStatus | 'all';
  page?: number;
  pageSize?: number;
};

export type UpdateAiDraftInput = {
  humanManualEditLevel?: string | null;
  draftReadiness?: string | null;
  fieldReviews?: unknown;
  reviewNotes?: string | null;
};

export type TransitionAiDraftInput = {
  reviewNotes?: string | null;
};

