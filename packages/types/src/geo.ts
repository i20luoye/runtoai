import type { ToolListItem } from './tool';

export type GeoPageType =
  | 'scenario'
  | 'best_tools'
  | 'alternatives'
  | 'comparison'
  | 'guide'
  | 'faq';

export type GeoPageStatus = 'draft' | 'published' | 'archived';

export type GeoPageFaq = {
  id?: string;
  question: string;
  answer: string;
  sortOrder?: number;
};

export type GeoPageToolInput = {
  toolId: string;
  reason?: string | null;
  sortOrder?: number;
  isRecommended?: boolean;
};

export type GeoPageTool = {
  id: string;
  reason: string | null;
  sortOrder: number;
  isRecommended: boolean;
  tool: ToolListItem;
};

export type GeoPageListItem = {
  id: string;
  title: string;
  slug: string;
  type: GeoPageType;
  summary: string;
  answerSnippet: string;
  status: GeoPageStatus;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  toolCount: number;
  faqCount: number;
};

export type GeoPageDetail = GeoPageListItem & {
  content: string;
  tools: GeoPageTool[];
  faqs: GeoPageFaq[];
};

export type PaginatedGeoPages = {
  items: GeoPageListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type GeoPageQuery = {
  type?: GeoPageType | 'all';
  page?: number;
  limit?: number;
};

export type GeoPageMutationPayload = {
  title: string;
  slug: string;
  type: GeoPageType;
  status?: GeoPageStatus;
  summary: string;
  answerSnippet: string;
  content: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  sortOrder?: number;
  faqs?: GeoPageFaq[];
  tools?: GeoPageToolInput[];
};
