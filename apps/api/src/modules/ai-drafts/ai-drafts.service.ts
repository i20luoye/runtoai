import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import { type AiDraftStatus } from './dto/ai-draft-enums';
import { AdminAiDraftQueryDto } from './dto/list-ai-drafts.dto';
import {
  AiDraftDetailDto,
  AiDraftListItemDto,
  PaginatedAiDraftListDto,
} from './dto/ai-draft-response.dto';
import { UpdateAiDraftDto } from './dto/update-ai-draft.dto';
import {
  ApproveAiDraftDto,
  ApproveAiDraftResponseDto,
} from './dto/approve-ai-draft.dto';

type AiDraftRecord = AiDraftDetailDto & {
  status: AiDraftStatus;
};

interface AiFaqItem {
  question: string;
  answer: string;
}

interface AiExtractionResult {
  name?: string;
  slug?: string;
  website?: string;
  shortDescription?: string;
  whatIs?: string;
  features?: string[];
  useCases?: string[];
  pros?: string[];
  cons?: string[];
  pricingSummary?: string;
  pricingType?: string;
  seoTitle?: string;
  seoDescription?: string;
  categorySuggestions?: string[];
  tagSuggestions?: string[];
  faqs?: AiFaqItem[];
}

type AiDraftDelegate = {
  findMany(args: unknown): Promise<AiDraftRecord[]>;
  count(args: unknown): Promise<number>;
  findUnique(args: unknown): Promise<AiDraftRecord | null>;
  update(args: unknown): Promise<AiDraftRecord>;
};

type AdminLogDelegate = {
  create(args: unknown): Promise<unknown>;
};

const allowedTransitions: Record<AiDraftStatus, AiDraftStatus[]> = {
  pending_review: [
    'in_review',
    'rejected',
    'duplicate',
    'blocked_risk',
    'approved_as_tool_draft',
  ],
  in_review: [
    'needs_rewrite',
    'rejected',
    'duplicate',
    'blocked_risk',
    'pending_review',
    'approved_as_tool_draft',
  ],
  needs_rewrite: ['in_review', 'rejected', 'approved_as_tool_draft'],
  rejected: [],
  duplicate: ['rejected'],
  blocked_risk: ['rejected'],
  approved_as_tool_draft: [],
};

@Injectable()
export class AiDraftsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAdminDrafts(
    query: AdminAiDraftQueryDto,
  ): Promise<PaginatedAiDraftListDto> {
    const page = this.parsePositiveInt(query.page, 1);
    const pageSize = Math.min(this.parsePositiveInt(query.pageSize, 10), 50);
    const where = this.buildWhere(query);
    const [items, total] = await Promise.all([
      this.aiDrafts.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.aiDrafts.count({ where }),
    ]);

    return {
      items: items.map((item) => this.toListItem(item)),
      total,
      page,
      pageSize,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    };
  }

  async findAdminDraftById(id: string): Promise<AiDraftDetailDto> {
    const draft = await this.aiDrafts.findUnique({ where: { id } });

    if (!draft) {
      throw new NotFoundException('AI draft not found');
    }

    return this.toDetail(draft);
  }

  async updateDraft(
    id: string,
    dto: UpdateAiDraftDto,
  ): Promise<AiDraftDetailDto> {
    await this.ensureExists(id);
    const updated = await this.aiDrafts.update({
      where: { id },
      data: {
        humanManualEditLevel: dto.humanManualEditLevel,
        draftReadiness: dto.draftReadiness,
        fieldReviews: dto.fieldReviews,
        reviewNotes: dto.reviewNotes,
      },
    });

    return this.toDetail(updated);
  }

  async transitionDraft(
    id: string,
    nextStatus: AiDraftStatus,
    options: {
      adminId?: string;
      reviewNotes?: string | null;
    } = {},
  ): Promise<AiDraftDetailDto> {
    const draft = await this.ensureExists(id);
    const currentStatus = draft.status;

    if (!allowedTransitions[currentStatus].includes(nextStatus)) {
      throw new BadRequestException(
        `Invalid AI draft status transition: ${currentStatus} -> ${nextStatus}`,
      );
    }

    const terminalStatus = ['rejected', 'duplicate'].includes(nextStatus);
    const updated = await this.aiDrafts.update({
      where: { id },
      data: {
        status: nextStatus,
        reviewedById: options.adminId ?? draft.reviewedById,
        reviewNotes:
          options.reviewNotes !== undefined
            ? options.reviewNotes
            : draft.reviewNotes,
        reviewedAt: terminalStatus ? new Date() : draft.reviewedAt,
      },
    });

    await this.writeAdminLog(id, currentStatus, nextStatus, options);

    return this.toDetail(updated);
  }

  private get aiDrafts(): AiDraftDelegate {
    return (this.prisma as unknown as { aiExtractionDraft: AiDraftDelegate })
      .aiExtractionDraft;
  }

  private get adminLogs(): AdminLogDelegate {
    return (this.prisma as unknown as { adminLog: AdminLogDelegate }).adminLog;
  }

  private async ensureExists(id: string): Promise<AiDraftRecord> {
    const draft = await this.aiDrafts.findUnique({ where: { id } });

    if (!draft) {
      throw new NotFoundException('AI draft not found');
    }

    return draft;
  }

  private async writeAdminLog(
    draftId: string,
    previousStatus: AiDraftStatus,
    nextStatus: AiDraftStatus,
    options: { adminId?: string; reviewNotes?: string | null },
  ) {
    await this.adminLogs.create({
      data: {
        adminId: options.adminId,
        action: 'ai_draft.status_transition',
        entityType: 'ai_extraction_draft',
        entityId: draftId,
        metadata: {
          previousStatus,
          nextStatus,
          reviewNotes: options.reviewNotes ?? null,
        },
      },
    });
  }

  private parseAiResult(raw: unknown): AiExtractionResult {
    if (typeof raw !== 'object' || raw === null) {
      throw new BadRequestException('AI result data is empty or invalid');
    }
    return raw;
  }

  private buildWhere(query: AdminAiDraftQueryDto) {
    const keyword = query.q?.trim();

    return {
      ...(query.status ? { status: query.status } : {}),
      ...(keyword
        ? {
            OR: [
              { sourceName: { contains: keyword, mode: 'insensitive' } },
              { sourceUrl: { contains: keyword, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }

  private parsePositiveInt(value: string | undefined, fallback: number) {
    if (!value) return fallback;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  }

  async approveAsToolDraft(
    id: string,
    dto: ApproveAiDraftDto,
    adminId?: string,
  ): Promise<ApproveAiDraftResponseDto> {
    const draft = await this.ensureExists(id);

    // 1. 确认 status 不是 rejected / duplicate / blocked_risk
    const disallowed = ['rejected', 'duplicate', 'blocked_risk'];
    if (disallowed.includes(draft.status)) {
      throw new BadRequestException(
        `AI draft with status ${draft.status} cannot be approved`,
      );
    }

    // 2. 幂等防重：如果已存在 approvedToolId，直接返回 409 ConflictException
    if (draft.approvedToolId) {
      throw new ConflictException(
        `AI draft has already been approved as Tool ID: ${draft.approvedToolId}`,
      );
    }

    // 3. 校验 categoryId 是否存在
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category) {
        throw new BadRequestException(
          `Category ID ${dto.categoryId} not found`,
        );
      }
    } else {
      throw new BadRequestException('categoryId is required');
    }

    // 4. 校验 tagIds 是否存在
    if (dto.tagIds && dto.tagIds.length > 0) {
      const tags = await this.prisma.tag.findMany({
        where: { id: { in: dto.tagIds } },
      });
      if (tags.length !== dto.tagIds.length) {
        throw new BadRequestException('Some tagIds are invalid');
      }
    }

    // 5. 解析 aiResult
    const aiResult = this.parseAiResult(draft.aiResult);

    // 6. 开启 prisma.$transaction
    return this.prisma.$transaction(async (tx) => {
      // 校验 slug 唯一性
      const existingTool = await tx.tool.findUnique({
        where: { slug: aiResult.slug },
      });
      if (existingTool) {
        throw new BadRequestException(
          `Tool slug "${aiResult.slug}" already exists`,
        );
      }

      // 7. 定价确认值
      const pricingType = dto.confirmedPricingType ?? 'unknown';

      // 8. 过滤 FAQs
      const faqsToCreate: {
        question: string;
        answer: string;
        sortOrder: number;
      }[] = [];
      if (
        dto.confirmedFaqIds &&
        dto.confirmedFaqIds.length > 0 &&
        aiResult.faqs
      ) {
        aiResult.faqs.forEach((faq: AiFaqItem, idx: number) => {
          if (
            dto.confirmedFaqIds?.includes(String(idx)) ||
            dto.confirmedFaqIds?.includes(faq.question)
          ) {
            faqsToCreate.push({
              question: faq.question,
              answer: faq.answer,
              sortOrder: idx,
            });
          }
        });
      }

      // 9. 创建 Tool 及其关联实体 (ToolContent, SeoMeta, FAQs, Category, Tag)
      const tool = await tx.tool.create({
        data: {
          name: aiResult.name || draft.sourceName || 'Unnamed Tool',
          slug: aiResult.slug || `tool-${Date.now()}`,
          tagline: aiResult.shortDescription,
          description: aiResult.whatIs,
          websiteUrl: aiResult.website || draft.sourceUrl || '',
          status: 'draft',
          pricingType: pricingType,
          categories: {
            create: [
              {
                categoryId: dto.categoryId!,
                sortOrder: 0,
              },
            ],
          },
          tags: dto.tagIds
            ? {
                create: dto.tagIds.map((tagId) => ({ tagId })),
              }
            : undefined,
          content: {
            create: {
              overview: aiResult.whatIs,
              features: aiResult.features ?? [],
              useCases: aiResult.useCases ?? [],
              pros: aiResult.pros ?? [],
              cons: aiResult.cons ?? [],
              pricingSummary: aiResult.pricingSummary || null,
            },
          },
          faqs:
            faqsToCreate.length > 0
              ? {
                  create: faqsToCreate,
                }
              : undefined,
          seoMeta: {
            create: {
              title: aiResult.seoTitle || `${aiResult.name} - RunToAI`,
              description: aiResult.seoDescription || null,
              keywords: [],
            },
          },
        },
      });

      // 10. 更新 AiExtractionDraft
      await tx.aiExtractionDraft.update({
        where: { id: draft.id },
        data: {
          status: 'approved_as_tool_draft',
          approvedToolId: tool.id,
          approvedById: adminId || null,
          approvedAt: new Date(),
          reviewNotes:
            dto.reviewNotes !== undefined ? dto.reviewNotes : draft.reviewNotes,
        },
      });

      // 11. 写入 AdminLog
      await tx.adminLog.create({
        data: {
          adminId: adminId || null,
          action: 'ai_draft.approve_as_tool_draft',
          entityType: 'ai_extraction_draft',
          entityId: draft.id,
          metadata: {
            toolId: tool.id,
            slug: tool.slug,
            categoryId: dto.categoryId,
            tagIds: dto.tagIds,
            pricingType,
          },
        },
      });

      return {
        toolId: tool.id,
        name: tool.name,
        slug: tool.slug,
      };
    });
  }

  private toListItem(draft: AiDraftRecord): AiDraftListItemDto {
    return {
      id: draft.id,
      sourceName: draft.sourceName,
      sourceUrl: draft.sourceUrl,
      status: draft.status,
      aiConfidenceScore: draft.aiConfidenceScore,
      aiManualEditLevel: draft.aiManualEditLevel,
      draftReadiness: draft.draftReadiness,
      riskFlags: draft.riskFlags,
      uncertainFields: draft.uncertainFields,
      approvedToolId: draft.approvedToolId,
      approvedById: draft.approvedById,
      approvedAt: draft.approvedAt,
      createdAt: draft.createdAt,
      updatedAt: draft.updatedAt,
      reviewedAt: draft.reviewedAt,
    };
  }

  private toDetail(draft: AiDraftRecord): AiDraftDetailDto {
    return {
      ...this.toListItem(draft),
      sourceType: draft.sourceType,
      aiProvider: draft.aiProvider,
      aiModel: draft.aiModel,
      promptVersion: draft.promptVersion,
      humanManualEditLevel: draft.humanManualEditLevel,
      aiResult: draft.aiResult,
      fieldReviews: draft.fieldReviews,
      lowInfoMode: draft.lowInfoMode,
      lowInfoReasons: draft.lowInfoReasons,
      reviewNotes: draft.reviewNotes,
      reviewedById: draft.reviewedById,
    };
  }
}
