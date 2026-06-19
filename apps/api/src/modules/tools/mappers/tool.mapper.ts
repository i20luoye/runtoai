import { ToolDetailDto, ToolListItemDto } from '../dto/tool-response.dto';

type ToolRelationRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
};

type ToolCategoryRecord = ToolRelationRecord & {
  parentId: string | null;
  isFeatured: boolean;
};

type ToolRecord = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  websiteUrl: string;
  logoUrl: string | null;
  status: string;
  pricingType: string;
  isFeatured: boolean;
  reviewRequired: boolean;
  lastEditedAfterPublishAt: Date | null;
  lastReviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  categories?: Array<{ category: ToolCategoryRecord }>;
  tags?: Array<{ tag: ToolRelationRecord }>;
  content?: {
    overview: string | null;
    features: string[];
    useCases: string[];
    pros: string[];
    cons: string[];
    pricingSummary: string | null;
  } | null;
  faqs?: Array<{
    id: string;
    question: string;
    answer: string;
    sortOrder: number;
  }>;
  seoMeta?: {
    title: string;
    description: string | null;
    keywords: string[];
    canonicalUrl: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    ogImage: string | null;
  } | null;
};

export function toToolListItem(tool: ToolRecord): ToolListItemDto {
  return {
    id: tool.id,
    name: tool.name,
    slug: tool.slug,
    tagline: tool.tagline,
    description: tool.description,
    websiteUrl: tool.websiteUrl,
    logoUrl: tool.logoUrl,
    status: tool.status as ToolListItemDto['status'],
    pricingType: tool.pricingType as ToolListItemDto['pricingType'],
    isFeatured: tool.isFeatured,
    reviewRequired: tool.reviewRequired,
    lastEditedAfterPublishAt: tool.lastEditedAfterPublishAt,
    lastReviewedAt: tool.lastReviewedAt,
    createdAt: tool.createdAt,
    updatedAt: tool.updatedAt,
    categories: (tool.categories ?? []).map(({ category }) => category),
    tags: (tool.tags ?? []).map(({ tag }) => tag),
  };
}

export function toToolDetail(tool: ToolRecord): ToolDetailDto {
  return {
    ...toToolListItem(tool),
    content: tool.content ?? null,
    faqs: tool.faqs ?? [],
    seoMeta: tool.seoMeta ?? null,
  };
}
