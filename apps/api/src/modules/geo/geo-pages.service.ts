import { Injectable, NotFoundException } from '@nestjs/common';
import { GeoPageStatus, Prisma } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import { CreateGeoPageDto } from './dto/create-geo-page.dto';
import {
  AdminGeoPageQueryDto,
  GeoPageQueryDto,
} from './dto/geo-page-query.dto';
import {
  GeoPageDetailDto,
  GeoPageListItemDto,
  PaginatedGeoPageListDto,
} from './dto/geo-page-response.dto';
import { UpdateGeoPageDto } from './dto/update-geo-page.dto';
import { toGeoPageDetail, toGeoPageListItem } from './geo-page.mapper';

const geoToolInclude = {
  tool: {
    include: {
      categories: {
        include: { category: true },
        orderBy: { sortOrder: 'asc' },
      },
      tags: { include: { tag: true } },
    },
  },
} satisfies Prisma.GeoPageToolInclude;

const geoPageInclude = {
  tools: {
    include: geoToolInclude,
    orderBy: { sortOrder: 'asc' },
  },
  faqs: {
    orderBy: { sortOrder: 'asc' },
  },
  _count: {
    select: {
      tools: true,
      faqs: true,
    },
  },
} satisfies Prisma.GeoPageInclude;

@Injectable()
export class GeoPagesService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedPages(
    query: GeoPageQueryDto,
  ): Promise<PaginatedGeoPageListDto> {
    const page = this.parsePositiveInt(query.page, 1);
    const limit = Math.min(this.parsePositiveInt(query.limit, 12), 48);
    const where: Prisma.GeoPageWhereInput = {
      status: GeoPageStatus.published,
      ...(query.type ? { type: query.type } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.geoPage.findMany({
        where,
        include: geoPageInclude,
        orderBy: [
          { sortOrder: 'asc' },
          { publishedAt: 'desc' },
          { updatedAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.geoPage.count({ where }),
    ]);

    return {
      items: items.map(toGeoPageListItem),
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    };
  }

  async findPublishedBySlug(slug: string): Promise<GeoPageDetailDto> {
    const page = await this.prisma.geoPage.findFirst({
      where: { slug, status: GeoPageStatus.published },
      include: geoPageInclude,
    });

    if (!page) {
      throw new NotFoundException('GEO page not found');
    }

    return toGeoPageDetail(page);
  }

  async findAdminPages(
    query: AdminGeoPageQueryDto,
  ): Promise<GeoPageListItemDto[]> {
    const keyword = query.q?.trim();
    const pages = await this.prisma.geoPage.findMany({
      where: {
        ...(query.type ? { type: query.type } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(keyword
          ? {
              OR: [
                { title: { contains: keyword, mode: 'insensitive' } },
                { slug: { contains: keyword, mode: 'insensitive' } },
                { summary: { contains: keyword, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: geoPageInclude,
      orderBy: [{ updatedAt: 'desc' }, { title: 'asc' }],
    });

    return pages.map(toGeoPageListItem);
  }

  async findAdminById(id: string): Promise<GeoPageDetailDto> {
    const page = await this.prisma.geoPage.findUnique({
      where: { id },
      include: geoPageInclude,
    });

    if (!page) {
      throw new NotFoundException('GEO page not found');
    }

    return toGeoPageDetail(page);
  }

  async create(dto: CreateGeoPageDto): Promise<GeoPageDetailDto> {
    const status = dto.status ?? GeoPageStatus.draft;
    const page = await this.prisma.geoPage.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        type: dto.type,
        summary: dto.summary,
        answerSnippet: dto.answerSnippet,
        content: dto.content,
        status,
        seoTitle: dto.seoTitle,
        seoDescription: dto.seoDescription,
        canonicalUrl: dto.canonicalUrl,
        sortOrder: dto.sortOrder ?? 0,
        publishedAt: status === GeoPageStatus.published ? new Date() : null,
        faqs: this.createFaqRelations(dto.faqs),
        tools: this.createToolRelations(dto.tools),
      },
      include: geoPageInclude,
    });

    return toGeoPageDetail(page);
  }

  async update(id: string, dto: UpdateGeoPageDto): Promise<GeoPageDetailDto> {
    const page = await this.prisma.geoPage.update({
      where: { id },
      data: {
        title: dto.title,
        slug: dto.slug,
        type: dto.type,
        summary: dto.summary,
        answerSnippet: dto.answerSnippet,
        content: dto.content,
        status: dto.status,
        seoTitle: dto.seoTitle,
        seoDescription: dto.seoDescription,
        canonicalUrl: dto.canonicalUrl,
        sortOrder: dto.sortOrder,
        publishedAt:
          dto.status === GeoPageStatus.published
            ? new Date()
            : dto.status
              ? null
              : undefined,
        faqs: dto.faqs
          ? {
              deleteMany: {},
              create: this.cleanFaqs(dto.faqs),
            }
          : undefined,
        tools: dto.tools
          ? {
              deleteMany: {},
              create: this.cleanToolRelations(dto.tools),
            }
          : undefined,
      },
      include: geoPageInclude,
    });

    return toGeoPageDetail(page);
  }

  async archive(id: string): Promise<GeoPageDetailDto> {
    const page = await this.prisma.geoPage.update({
      where: { id },
      data: {
        status: GeoPageStatus.archived,
        publishedAt: null,
      },
      include: geoPageInclude,
    });

    return toGeoPageDetail(page);
  }

  private createFaqRelations(faqs?: CreateGeoPageDto['faqs']) {
    return faqs?.length ? { create: this.cleanFaqs(faqs) } : undefined;
  }

  private createToolRelations(tools?: CreateGeoPageDto['tools']) {
    return tools?.length
      ? { create: this.cleanToolRelations(tools) }
      : undefined;
  }

  private cleanFaqs(faqs: NonNullable<CreateGeoPageDto['faqs']>) {
    return faqs
      .filter((faq) => faq.question?.trim() && faq.answer?.trim())
      .map((faq, sortOrder) => ({
        question: faq.question.trim(),
        answer: faq.answer.trim(),
        sortOrder: faq.sortOrder ?? sortOrder,
      }));
  }

  private cleanToolRelations(tools: NonNullable<CreateGeoPageDto['tools']>) {
    return tools.map((tool, sortOrder) => ({
      toolId: tool.toolId,
      reason: tool.reason,
      sortOrder: tool.sortOrder ?? sortOrder,
      isRecommended: tool.isRecommended ?? false,
    }));
  }

  private parsePositiveInt(value: string | undefined, fallback: number) {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) {
      return fallback;
    }

    return parsed;
  }
}
