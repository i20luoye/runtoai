import type { CategoryItem } from './category';
import type { PaginatedResponse } from './pagination';
import type { TagItem } from './tag';

export type ToolStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'rejected'
  | 'archived';

export type PricingType = 'free' | 'freemium' | 'paid' | 'unknown';

export type ToolContent = {
  overview?: string | null;
  features?: string[];
  useCases?: string[];
  pros?: string[];
  cons?: string[];
  pricingSummary?: string | null;
};

export type ToolFaq = {
  id?: string;
  question: string;
  answer: string;
  sortOrder?: number;
};

export type SeoMeta = {
  title: string;
  description?: string | null;
  keywords?: string[];
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
};

export type ToolListItem = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  websiteUrl: string;
  logoUrl: string | null;
  status: ToolStatus;
  pricingType: PricingType;
  isFeatured: boolean;
  reviewRequired?: boolean;
  lastEditedAfterPublishAt?: string | null;
  lastReviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  categories: CategoryItem[];
  tags: TagItem[];
};

export type ToolDetail = ToolListItem & {
  content: ToolContent | null;
  faqs: ToolFaq[];
  seoMeta: SeoMeta | null;
};

export type PublishQcSeverity = 'blocker' | 'warning' | 'pass';

export type PublishQcItem = {
  key: string;
  label: string;
  severity: PublishQcSeverity;
  message: string;
  field?: string;
};

export type PublishQcReport = {
  toolId: string;
  status: string;
  canPublish: boolean;
  blockerCount: number;
  warningCount: number;
  passCount: number;
  blockers: PublishQcItem[];
  warnings: PublishQcItem[];
  passed: PublishQcItem[];
};

export type PublishToolPayload = {
  confirm: boolean;
  reviewNotes?: string;
};

export type PublishToolResponse = {
  toolId: string;
  oldStatus: 'draft';
  newStatus: 'published';
  publishedAt: string;
  searchSyncStatus: 'synced' | 'failed';
  searchSyncError?: string;
};

export type UnpublishToolPayload = {
  confirm: boolean;
  reviewNotes: string;
};

export type UnpublishToolResponse = {
  toolId: string;
  oldStatus: 'published';
  newStatus: 'archived';
  unpublishedAt: string;
  searchSyncStatus: 'synced' | 'failed';
  searchSyncError?: string;
};

export type PaginatedTools = PaginatedResponse<ToolListItem>;

export type ToolListQuery = {
  q?: string;
  category?: string;
  tag?: string;
  pricingType?: PricingType | 'all';
  page?: number;
  pageSize?: number;
};

export type MarkReviewedPayload = {
  confirm: boolean;
  reviewNotes: string;
};

export type MarkReviewedResponse = {
  toolId: string;
  status: 'published';
  reviewRequired: boolean;
  lastReviewedAt: string;
};

