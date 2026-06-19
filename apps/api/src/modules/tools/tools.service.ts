import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PricingType, Prisma, ToolStatus } from '@prisma/client';

import type { CurrentAdminPayload } from '../../common/decorators/current-admin.decorator';
import { PrismaService } from '../../database/prisma.service';
import { SearchSyncService } from '../search/search-sync.service';
import { PublishToolDto, PublishToolResponseDto } from './dto/publish-tool.dto';
import {
  UnpublishToolDto,
  UnpublishToolResponseDto,
} from './dto/unpublish-tool.dto';
import { AdminToolQueryDto, ToolQueryDto } from './dto/tool-query.dto';
import {
  PaginatedToolListDto,
  ToolDetailDto,
  ToolListItemDto,
} from './dto/tool-response.dto';
import { CreateToolDto } from './dto/create-tool.dto';
import { UpdateToolDto } from './dto/update-tool.dto';
import {
  MarkReviewedDto,
  MarkReviewedResponseDto,
} from './dto/mark-reviewed.dto';
import { toToolDetail, toToolListItem } from './mappers/tool.mapper';
import { ToolsPublishQcService } from './tools-publish-qc.service';

const toolInclude = {
  categories: {
    include: { category: true },
    orderBy: { sortOrder: 'asc' },
  },
  tags: {
    include: { tag: true },
  },
  content: true,
  faqs: {
    orderBy: { sortOrder: 'asc' },
  },
  seoMeta: true,
} satisfies Prisma.ToolInclude;

@Injectable()
export class ToolsService {
  private readonly logger = new Logger(ToolsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly searchSyncService: SearchSyncService,
    private readonly toolsPublishQcService: ToolsPublishQcService,
  ) {}

  async findPublishedTools(query: ToolQueryDto): Promise<PaginatedToolListDto> {
    const page = this.parsePositiveInt(query.page, 1);
    const pageSize = Math.min(this.parsePositiveInt(query.pageSize, 12), 48);
    const where = this.buildPublishedWhere(query);
    const [tools, total] = await Promise.all([
      this.prisma.tool.findMany({
        where,
        include: toolInclude,
        orderBy: [
          { sortOrder: 'asc' },
          { publishedAt: 'desc' },
          { name: 'asc' },
        ],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.tool.count({ where }),
    ]);

    return {
      items: tools.map(toToolListItem),
      total,
      page,
      pageSize,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    };
  }

  async findPublishedToolBySlug(slug: string): Promise<ToolDetailDto> {
    const tool = await this.prisma.tool.findFirst({
      where: { slug, status: ToolStatus.published },
      include: toolInclude,
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    return toToolDetail(tool);
  }

  async findAdminTools(query: AdminToolQueryDto): Promise<ToolListItemDto[]> {
    const tools = await this.prisma.tool.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.category
          ? { categories: { some: { category: { slug: query.category } } } }
          : {}),
        ...(query.tag ? { tags: { some: { tag: { slug: query.tag } } } } : {}),
      },
      include: toolInclude,
      orderBy: [{ updatedAt: 'desc' }, { name: 'asc' }],
    });

    return tools.map(toToolListItem);
  }

  async findAdminToolById(id: string): Promise<ToolDetailDto> {
    const tool = await this.prisma.tool.findUnique({
      where: { id },
      include: toolInclude,
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    return toToolDetail(tool);
  }

  async createAdminTool(dto: CreateToolDto): Promise<ToolDetailDto> {
    if (dto.status === ToolStatus.published) {
      throw new BadRequestException(
        'Tools cannot be created as published. Use POST /api/admin/tools/:id/publish instead.',
      );
    }

    const status = dto.status ?? ToolStatus.draft;
    const tool = await this.prisma.tool.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        tagline: dto.tagline,
        description: dto.description,
        websiteUrl: dto.websiteUrl,
        logoUrl: dto.logoUrl,
        status,
        pricingType: dto.pricingType ?? PricingType.unknown,
        categories: this.createCategoryRelations(dto.categoryIds),
        tags: this.createTagRelations(dto.tagIds),
        content: dto.content
          ? { create: this.cleanContent(dto.content) }
          : undefined,
        faqs: dto.faqs ? { create: this.cleanFaqs(dto.faqs) } : undefined,
        seoMeta: dto.seoMeta
          ? { create: this.cleanSeoMeta(dto.seoMeta) }
          : undefined,
      },
      include: toolInclude,
    });
    await this.syncSearchIndex(tool);

    return toToolDetail(tool);
  }

  async updateAdminTool(
    id: string,
    dto: UpdateToolDto,
    admin?: CurrentAdminPayload,
  ): Promise<ToolDetailDto> {
    const existing = await this.prisma.tool.findUnique({
      where: { id },
      include: {
        categories: true,
        tags: true,
        content: true,
        faqs: true,
        seoMeta: true,
      },
    });

    if (!existing) {
      throw new NotFoundException('Tool not found');
    }

    if (dto.status !== undefined) {
      if (
        dto.status === ToolStatus.published &&
        existing.status !== ToolStatus.published
      ) {
        throw new BadRequestException(
          'Tools cannot be published through the update API. Use POST /api/admin/tools/:id/publish instead.',
        );
      }

      if (
        existing.status === ToolStatus.published &&
        dto.status !== ToolStatus.published
      ) {
        throw new BadRequestException(
          'Published tools cannot change status through the update API. Use POST /api/admin/tools/:id/unpublish instead.',
        );
      }
    }

    const isPublished = existing.status === ToolStatus.published;
    const lastEditedAfterPublishAt = new Date();

    // Determine changed fields (best effort)
    const changedFields: string[] = [];
    if (isPublished) {
      if (dto.name !== undefined && dto.name !== existing.name)
        changedFields.push('name');
      if (dto.slug !== undefined && dto.slug !== existing.slug)
        changedFields.push('slug');
      if (dto.tagline !== undefined && dto.tagline !== existing.tagline)
        changedFields.push('tagline');
      if (
        dto.description !== undefined &&
        dto.description !== existing.description
      )
        changedFields.push('description');
      if (
        dto.websiteUrl !== undefined &&
        dto.websiteUrl !== existing.websiteUrl
      )
        changedFields.push('websiteUrl');
      if (dto.logoUrl !== undefined && dto.logoUrl !== existing.logoUrl)
        changedFields.push('logoUrl');
      if (
        dto.pricingType !== undefined &&
        dto.pricingType !== existing.pricingType
      )
        changedFields.push('pricingType');
      if (dto.categoryIds !== undefined) {
        const existingCatIds = existing.categories
          .map((c) => c.categoryId)
          .sort();
        const newCatIds = [...dto.categoryIds].sort();
        if (JSON.stringify(existingCatIds) !== JSON.stringify(newCatIds)) {
          changedFields.push('categoryIds');
        }
      }
      if (dto.tagIds !== undefined) {
        const existingTagIds = existing.tags.map((t) => t.tagId).sort();
        const newTagIds = [...dto.tagIds].sort();
        if (JSON.stringify(existingTagIds) !== JSON.stringify(newTagIds)) {
          changedFields.push('tagIds');
        }
      }
      if (dto.content !== undefined) {
        const cleanNew = this.cleanContent(dto.content);
        const currentOverview = existing.content?.overview ?? null;
        const currentPricingSummary = existing.content?.pricingSummary ?? null;
        if (
          cleanNew.overview !== currentOverview ||
          cleanNew.pricingSummary !== currentPricingSummary ||
          JSON.stringify(cleanNew.features) !==
            JSON.stringify(existing.content?.features ?? []) ||
          JSON.stringify(cleanNew.useCases) !==
            JSON.stringify(existing.content?.useCases ?? []) ||
          JSON.stringify(cleanNew.pros) !==
            JSON.stringify(existing.content?.pros ?? []) ||
          JSON.stringify(cleanNew.cons) !==
            JSON.stringify(existing.content?.cons ?? [])
        ) {
          changedFields.push('content');
        }
      }
      if (dto.faqs !== undefined) {
        const cleanNewFaqs = this.cleanFaqs(dto.faqs);
        const existingFaqsClean = existing.faqs.map((f) => ({
          question: f.question,
          answer: f.answer,
          sortOrder: f.sortOrder,
        }));
        if (
          JSON.stringify(cleanNewFaqs) !== JSON.stringify(existingFaqsClean)
        ) {
          changedFields.push('faqs');
        }
      }
      if (dto.seoMeta !== undefined) {
        const cleanNewSeo = this.cleanSeoMeta(dto.seoMeta);
        const currentTitle = existing.seoMeta?.title ?? null;
        const currentDescription = existing.seoMeta?.description ?? null;
        if (
          cleanNewSeo.title !== currentTitle ||
          cleanNewSeo.description !== currentDescription ||
          JSON.stringify(cleanNewSeo.keywords) !==
            JSON.stringify(existing.seoMeta?.keywords ?? []) ||
          cleanNewSeo.canonicalUrl !==
            (existing.seoMeta?.canonicalUrl ?? null) ||
          cleanNewSeo.ogTitle !== (existing.seoMeta?.ogTitle ?? null) ||
          cleanNewSeo.ogDescription !==
            (existing.seoMeta?.ogDescription ?? null) ||
          cleanNewSeo.ogImage !== (existing.seoMeta?.ogImage ?? null)
        ) {
          changedFields.push('seoMeta');
        }
      }
    }

    const { tool, logId } = await this.prisma.$transaction(async (tx) => {
      const tool = await tx.tool.update({
        where: { id },
        data: {
          name: dto.name,
          slug: dto.slug,
          tagline: dto.tagline,
          description: dto.description,
          websiteUrl: dto.websiteUrl,
          logoUrl: dto.logoUrl,
          status: dto.status,
          pricingType: dto.pricingType,
          reviewRequired: isPublished
            ? changedFields.length > 0
              ? true
              : existing.reviewRequired
            : false,
          lastEditedAfterPublishAt: isPublished
            ? changedFields.length > 0
              ? lastEditedAfterPublishAt
              : existing.lastEditedAfterPublishAt
            : null,
          categories: this.replaceCategoryRelations(dto.categoryIds),
          tags: this.replaceTagRelations(dto.tagIds),
          content: dto.content
            ? {
                upsert: {
                  create: this.cleanContent(dto.content),
                  update: this.cleanContent(dto.content),
                },
              }
            : undefined,
          faqs: dto.faqs
            ? {
                deleteMany: {},
                create: this.cleanFaqs(dto.faqs),
              }
            : undefined,
          seoMeta: dto.seoMeta
            ? {
                upsert: {
                  create: this.cleanSeoMeta(dto.seoMeta),
                  update: this.cleanSeoMeta(dto.seoMeta),
                },
              }
            : undefined,
        },
        include: toolInclude,
      });

      let logId: string | undefined;
      if (isPublished && admin && changedFields.length > 0) {
        const log = await tx.adminLog.create({
          data: {
            adminId: admin.id,
            action: 'edit_tool_published',
            entityType: 'tool',
            entityId: id,
            metadata: {
              oldStatus: ToolStatus.published,
              newStatus: ToolStatus.published,
              reviewRequired: true,
              lastEditedAfterPublishAt: lastEditedAfterPublishAt.toISOString(),
              changedFields,
              searchSyncStatus: 'pending',
            },
          },
        });
        logId = log.id;
      }

      return { tool, logId };
    });

    const syncResult = await this.syncSearchIndex(tool);
    if (logId) {
      await this.persistSearchSyncStatus(logId, syncResult);
    }

    return toToolDetail(tool);
  }

  async markReviewedAdminTool(
    id: string,
    dto: MarkReviewedDto,
    admin: CurrentAdminPayload,
  ): Promise<MarkReviewedResponseDto> {
    if (dto.confirm !== true) {
      throw new BadRequestException('Confirmation is required');
    }

    const reviewNotes = dto.reviewNotes?.trim() ?? '';
    if (!reviewNotes) {
      throw new BadRequestException('Review notes are required');
    }

    const tool = await this.prisma.tool.findUnique({
      where: { id },
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    if (tool.status !== ToolStatus.published) {
      throw new ConflictException(
        'Only published tools can be marked as reviewed',
      );
    }

    const previousReviewRequired = tool.reviewRequired;
    const lastReviewedAt = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.tool.update({
        where: { id },
        data: {
          reviewRequired: false,
          lastReviewedAt,
        },
      });

      await tx.adminLog.create({
        data: {
          adminId: admin.id,
          action: 'review_tool_edit',
          entityType: 'tool',
          entityId: id,
          metadata: {
            toolId: id,
            reviewNotes,
            previousReviewRequired,
            lastReviewedAt: lastReviewedAt.toISOString(),
            reviewedById: admin.id,
          },
        },
      });
    });

    return {
      toolId: id,
      status: 'published',
      reviewRequired: false,
      lastReviewedAt: lastReviewedAt.toISOString(),
    };
  }

  async publishAdminTool(
    id: string,
    dto: PublishToolDto,
    admin: CurrentAdminPayload,
  ): Promise<PublishToolResponseDto> {
    if (admin.role !== 'super_admin') {
      throw new ForbiddenException('Only super_admin can publish tools');
    }

    if (dto.confirm !== true) {
      throw new BadRequestException('Manual publish confirmation is required');
    }

    const tool = await this.prisma.tool.findUnique({
      where: { id },
      include: toolInclude,
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    if (tool.status !== ToolStatus.draft) {
      throw new ConflictException('Only draft tools can be published');
    }

    const publishQcReport =
      await this.toolsPublishQcService.getPublishQcReport(id);

    if (publishQcReport.blockerCount > 0) {
      throw new BadRequestException(
        'Publish QC blockers must be resolved before publishing',
      );
    }

    const reviewNotes = dto.reviewNotes?.trim() ?? '';

    if (publishQcReport.warningCount > 0 && !reviewNotes) {
      throw new BadRequestException(
        'Review notes are required when publish QC has warnings',
      );
    }

    const publishedAt = new Date();
    const { tool: publishedTool, logId } = await this.prisma.$transaction(
      async (tx) => {
        const publishedTool = await tx.tool.update({
          where: { id },
          data: {
            status: ToolStatus.published,
            publishedAt,
            reviewRequired: false,
            lastReviewedAt: publishedAt,
            lastEditedAfterPublishAt: null,
          },
          include: toolInclude,
        });

        const log = await tx.adminLog.create({
          data: {
            adminId: admin.id,
            action: 'publish_tool',
            entityType: 'tool',
            entityId: id,
            metadata: {
              oldStatus: ToolStatus.draft,
              newStatus: ToolStatus.published,
              publishedAt: publishedAt.toISOString(),
              blockerCount: publishQcReport.blockerCount,
              warningCount: publishQcReport.warningCount,
              reviewNotes: reviewNotes || null,
              searchSyncStatus: 'pending',
            },
          },
        });

        return { tool: publishedTool, logId: log.id };
      },
    );

    const syncResult = await this.syncSearchIndex(publishedTool);
    await this.persistSearchSyncStatus(logId, syncResult);

    return {
      toolId: publishedTool.id,
      oldStatus: 'draft',
      newStatus: 'published',
      publishedAt:
        publishedTool.publishedAt?.toISOString() ?? publishedAt.toISOString(),
      searchSyncStatus: syncResult.status,
      ...(syncResult.errorMessage
        ? { searchSyncError: syncResult.errorMessage }
        : {}),
    };
  }

  async unpublishAdminTool(
    id: string,
    dto: UnpublishToolDto,
    admin: CurrentAdminPayload,
  ): Promise<UnpublishToolResponseDto> {
    if (admin.role !== 'super_admin') {
      throw new ForbiddenException('Only super_admin can unpublish tools');
    }

    if (dto.confirm !== true) {
      throw new BadRequestException(
        'Manual unpublish confirmation is required',
      );
    }

    const reviewNotes = dto.reviewNotes?.trim() ?? '';

    if (!reviewNotes) {
      throw new BadRequestException(
        'Review notes are required to explain the unpublish reason',
      );
    }

    const tool = await this.prisma.tool.findUnique({
      where: { id },
      include: toolInclude,
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    if (tool.status !== ToolStatus.published) {
      throw new ConflictException('Only published tools can be unpublished');
    }

    const oldPublishedAt = tool.publishedAt;
    const unpublishedAt = new Date();
    const { tool: archivedTool, logId } = await this.prisma.$transaction(
      async (tx) => {
        const archivedTool = await tx.tool.update({
          where: { id },
          data: {
            status: ToolStatus.archived,
            publishedAt: null,
            reviewRequired: false,
          },
          include: toolInclude,
        });

        const log = await tx.adminLog.create({
          data: {
            adminId: admin.id,
            action: 'unpublish_tool',
            entityType: 'tool',
            entityId: id,
            metadata: {
              oldStatus: ToolStatus.published,
              newStatus: ToolStatus.archived,
              oldPublishedAt: oldPublishedAt?.toISOString() ?? null,
              unpublishedAt: unpublishedAt.toISOString(),
              reviewNotes,
              searchSyncStatus: 'pending',
            },
          },
        });

        return { tool: archivedTool, logId: log.id };
      },
    );

    const syncResult = await this.syncSearchIndex(archivedTool);
    await this.persistSearchSyncStatus(logId, syncResult);

    return {
      toolId: archivedTool.id,
      oldStatus: 'published',
      newStatus: 'archived',
      unpublishedAt: unpublishedAt.toISOString(),
      searchSyncStatus: syncResult.status,
      ...(syncResult.errorMessage
        ? { searchSyncError: syncResult.errorMessage }
        : {}),
    };
  }

  private async syncSearchIndex(
    tool: Prisma.ToolGetPayload<{
      include: typeof toolInclude;
    }>,
  ): Promise<{ status: 'synced' | 'failed'; errorMessage?: string }> {
    try {
      await this.searchSyncService.syncToolStrict(tool);
      return { status: 'synced' };
    } catch (error) {
      const errorMessage = this.extractSearchSyncErrorMessage(error);
      this.logger.warn(
        `Tool search index sync failed for ${tool.id}: ${errorMessage}`,
      );
      return { status: 'failed', errorMessage };
    }
  }

  /**
   * Extracts a human-readable error message from a search sync failure.
   * The Typesense client may throw errors with empty `message` but non-empty
   * `code` (e.g. ECONNREFUSED) or `name` properties.
   */
  private extractSearchSyncErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    if (error && typeof error === 'object') {
      const code = (error as { code?: string }).code;
      if (code) {
        return code;
      }
      const name = (error as { name?: string }).name;
      if (name && name !== 'Error') {
        return name;
      }
    }
    return String(error);
  }

  /**
   * Updates an AdminLog's metadata with the final searchSyncStatus.
   * Uses 方案 A: AdminLog is created with searchSyncStatus='pending' in the
   * transaction, then updated after search sync completes.
   * Failures to update the log are warned but do not roll back the operation.
   */
  private async persistSearchSyncStatus(
    logId: string,
    syncResult: { status: 'synced' | 'failed'; errorMessage?: string },
  ): Promise<void> {
    try {
      const existing = await this.prisma.adminLog.findUnique({
        where: { id: logId },
        select: { metadata: true },
      });
      if (!existing) {
        return;
      }
      const metadata =
        (existing.metadata as Record<string, unknown> | null) ?? {};
      await this.prisma.adminLog.update({
        where: { id: logId },
        data: {
          metadata: {
            ...metadata,
            searchSyncStatus: syncResult.status,
            ...(syncResult.errorMessage
              ? { searchSyncError: syncResult.errorMessage }
              : {}),
          },
        },
      });
    } catch (error) {
      this.logger.warn(
        `Failed to persist searchSyncStatus to AdminLog ${logId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private buildPublishedWhere(query: ToolQueryDto): Prisma.ToolWhereInput {
    const keyword = query.q?.trim();

    return {
      status: ToolStatus.published,
      ...(keyword
        ? {
            OR: [
              { name: { contains: keyword, mode: 'insensitive' } },
              { slug: { contains: keyword, mode: 'insensitive' } },
              { tagline: { contains: keyword, mode: 'insensitive' } },
              { description: { contains: keyword, mode: 'insensitive' } },
              { websiteUrl: { contains: keyword, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.category
        ? { categories: { some: { category: { slug: query.category } } } }
        : {}),
      ...(query.tag ? { tags: { some: { tag: { slug: query.tag } } } } : {}),
      ...(query.pricingType ? { pricingType: query.pricingType } : {}),
    };
  }

  private parsePositiveInt(value: string | undefined, fallback: number) {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) {
      return fallback;
    }

    return parsed;
  }

  private createCategoryRelations(categoryIds?: string[]) {
    return categoryIds?.length
      ? {
          create: categoryIds.map((categoryId, sortOrder) => ({
            categoryId,
            sortOrder,
          })),
        }
      : undefined;
  }

  private createTagRelations(tagIds?: string[]) {
    return tagIds?.length
      ? {
          create: tagIds.map((tagId) => ({
            tagId,
          })),
        }
      : undefined;
  }

  private replaceCategoryRelations(categoryIds?: string[]) {
    return categoryIds
      ? {
          deleteMany: {},
          create: categoryIds.map((categoryId, sortOrder) => ({
            categoryId,
            sortOrder,
          })),
        }
      : undefined;
  }

  private replaceTagRelations(tagIds?: string[]) {
    return tagIds
      ? {
          deleteMany: {},
          create: tagIds.map((tagId) => ({
            tagId,
          })),
        }
      : undefined;
  }

  private cleanContent(content: NonNullable<CreateToolDto['content']>) {
    return {
      overview: content.overview,
      features: content.features ?? [],
      useCases: content.useCases ?? [],
      pros: content.pros ?? [],
      cons: content.cons ?? [],
      pricingSummary: content.pricingSummary,
    };
  }

  private cleanFaqs(faqs: NonNullable<CreateToolDto['faqs']>) {
    return faqs.map((faq, sortOrder) => ({
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder ?? sortOrder,
    }));
  }

  private cleanSeoMeta(seoMeta: NonNullable<CreateToolDto['seoMeta']>) {
    return {
      title: seoMeta.title,
      description: seoMeta.description,
      keywords: seoMeta.keywords ?? [],
      canonicalUrl: seoMeta.canonicalUrl,
      ogTitle: seoMeta.ogTitle,
      ogDescription: seoMeta.ogDescription,
      ogImage: seoMeta.ogImage,
    };
  }
}
