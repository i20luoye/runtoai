import {
  BadRequestException,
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

type AiDraftRecord = AiDraftDetailDto & {
  status: AiDraftStatus;
};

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
  pending_review: ['in_review', 'rejected', 'duplicate', 'blocked_risk'],
  in_review: [
    'needs_rewrite',
    'rejected',
    'duplicate',
    'blocked_risk',
    'pending_review',
  ],
  needs_rewrite: ['in_review', 'rejected'],
  rejected: [],
  duplicate: ['rejected'],
  blocked_risk: ['rejected'],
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
