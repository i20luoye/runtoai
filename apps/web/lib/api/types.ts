import type {
  CategoryItem,
  PricingType,
  SeoMeta,
  TagItem,
  ToolContent,
  ToolFaq,
  ToolStatus,
} from "@runtoai/types";

export type {
  ApiResponse,
  AiDraftDetail,
  AiDraftListItem,
  AiDraftListQuery,
  AiDraftStatus,
  CategoryDetail,
  CategoryItem,
  GeoPageDetail,
  GeoPageFaq,
  GeoPageListItem,
  GeoPageMutationPayload,
  GeoPageQuery,
  GeoPageStatus,
  GeoPageTool,
  GeoPageToolInput,
  GeoPageType,
  PaginatedGeoPages,
  PaginatedResponse,
  PaginatedTools,
  PaginationQuery,
  PricingType,
  PublishQcItem,
  PublishQcReport,
  PublishQcSeverity,
  PublishToolPayload,
  PublishToolResponse,
  SeoMeta,
  TagDetail,
  TagItem,
  ToolContent,
  ToolDetail,
  ToolFaq,
  ToolListItem,
  ToolListQuery,
  ToolStatus,
  ToolSubmissionDetail,
  ToolSubmissionListItem,
  CreateToolSubmissionInput,
  UpdateToolSubmissionInput,
  ToolSubmissionStatus,
  PaginatedAiDrafts,
  TransitionAiDraftInput,
  UpdateAiDraftInput,
  UnpublishToolPayload,
  UnpublishToolResponse,
  MarkReviewedPayload,
  MarkReviewedResponse,
} from "@runtoai/types";

export type Category = CategoryItem;
export type Tag = TagItem;

export type AdminProfile = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

export type ToolMutationPayload = {
  name: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  websiteUrl: string;
  logoUrl?: string | null;
  status?: ToolStatus;
  pricingType?: PricingType;
  categoryIds?: string[];
  tagIds?: string[];
  content?: ToolContent;
  faqs?: ToolFaq[];
  seoMeta?: SeoMeta;
};

export type CategoryMutationPayload = {
  name: string;
  slug: string;
  description?: string | null;
  parentId?: string | null;
  sortOrder?: number;
  isFeatured?: boolean;
};

export type TagMutationPayload = {
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
};
