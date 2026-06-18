import { toToolListItem } from '../tools/mappers/tool.mapper';
import {
  GeoPageDetailDto,
  GeoPageListItemDto,
} from './dto/geo-page-response.dto';

type GeoPageRecord = {
  id: string;
  title: string;
  slug: string;
  type: string;
  summary: string;
  answerSnippet: string;
  content?: string;
  status: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  sortOrder: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  tools?: Array<{
    id: string;
    reason: string | null;
    sortOrder: number;
    isRecommended: boolean;
    tool: Parameters<typeof toToolListItem>[0];
  }>;
  faqs?: Array<{
    id: string;
    question: string;
    answer: string;
    sortOrder: number;
  }>;
  _count?: {
    tools?: number;
    faqs?: number;
  };
};

export function toGeoPageListItem(page: GeoPageRecord): GeoPageListItemDto {
  return {
    id: page.id,
    title: page.title,
    slug: page.slug,
    type: page.type as GeoPageListItemDto['type'],
    summary: page.summary,
    answerSnippet: page.answerSnippet,
    status: page.status as GeoPageListItemDto['status'],
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    canonicalUrl: page.canonicalUrl,
    sortOrder: page.sortOrder,
    publishedAt: page.publishedAt,
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
    toolCount: page._count?.tools ?? page.tools?.length ?? 0,
    faqCount: page._count?.faqs ?? page.faqs?.length ?? 0,
  };
}

export function toGeoPageDetail(page: GeoPageRecord): GeoPageDetailDto {
  return {
    ...toGeoPageListItem(page),
    content: page.content ?? '',
    tools: (page.tools ?? []).map((item) => ({
      id: item.id,
      reason: item.reason,
      sortOrder: item.sortOrder,
      isRecommended: item.isRecommended,
      tool: toToolListItem(item.tool),
    })),
    faqs: page.faqs ?? [],
  };
}
