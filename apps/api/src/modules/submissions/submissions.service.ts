import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Category,
  PricingType,
  Prisma,
  ToolStatus,
  ToolSubmission,
  ToolSubmissionStatus,
} from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import { ToolsService } from '../tools/tools.service';
import { CreateToolSubmissionDto } from './dto/create-tool-submission.dto';
import { AdminSubmissionQueryDto } from './dto/submission-query.dto';
import {
  PaginatedSubmissionListDto,
  SubmissionDetailDto,
} from './dto/submission-response.dto';
import { UpdateToolSubmissionDto } from './dto/update-tool-submission.dto';

@Injectable()
export class SubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
  ) {}

  async create(dto: CreateToolSubmissionDto) {
    // 1. Honeypot check
    if (dto.websiteTitle) {
      throw new BadRequestException('Spam detected');
    }

    // Basic required fields validation (in case ValidationPipe is missing)
    if (!dto.name?.trim()) {
      throw new BadRequestException('name is required');
    }
    if (!dto.websiteUrl?.trim()) {
      throw new BadRequestException('websiteUrl is required');
    }

    const websiteUrl = dto.websiteUrl.trim();

    // Basic URL format validation
    try {
      new URL(websiteUrl);
    } catch {
      throw new BadRequestException('Invalid website URL');
    }

    // Basic email validation if provided
    if (dto.submitterEmail?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(dto.submitterEmail.trim())) {
        throw new BadRequestException('Invalid submitter email');
      }
    }

    // 2. Duplicate Check
    // Tool duplicate URL (ignoring archived)
    const existingTool = await this.prisma.tool.findFirst({
      where: {
        websiteUrl: { equals: websiteUrl, mode: 'insensitive' },
        status: { not: ToolStatus.archived },
      },
    });
    if (existingTool) {
      throw new BadRequestException(
        'A tool with this website URL already exists',
      );
    }

    // ToolSubmission duplicate URL (ignoring rejected/archived)
    const existingSubmission = await this.prisma.toolSubmission.findFirst({
      where: {
        websiteUrl: { equals: websiteUrl, mode: 'insensitive' },
        status: {
          notIn: [ToolSubmissionStatus.rejected, ToolSubmissionStatus.archived],
        },
      },
    });
    if (existingSubmission) {
      throw new BadRequestException(
        'This tool has already been submitted and is under review',
      );
    }

    // If categoryId is provided, check if it exists
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category) {
        throw new BadRequestException('Category not found');
      }
    }

    // Create the submission record
    const submission = await this.prisma.toolSubmission.create({
      data: {
        name: dto.name.trim(),
        websiteUrl: websiteUrl,
        tagline: dto.tagline?.trim() || null,
        description: dto.description?.trim() || null,
        logoUrl: dto.logoUrl?.trim() || null,
        pricingType: dto.pricingType ?? PricingType.unknown,
        categoryId: dto.categoryId || null,
        tagIds: dto.tagIds || [],
        submitterName: dto.submitterName?.trim() || null,
        submitterEmail: dto.submitterEmail?.trim() || null,
        submitterNote: dto.submitterNote?.trim() || null,
        status: ToolSubmissionStatus.pending,
      },
    });

    return this.mapToDetail(submission);
  }

  async findAdminSubmissions(
    query: AdminSubmissionQueryDto,
  ): Promise<PaginatedSubmissionListDto> {
    const page = this.parsePositiveInt(query.page, 1);
    const pageSize = this.parsePositiveInt(query.pageSize, 10);
    const keyword = query.q?.trim();

    const where: Prisma.ToolSubmissionWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(keyword
        ? {
            OR: [
              { name: { contains: keyword, mode: 'insensitive' } },
              { websiteUrl: { contains: keyword, mode: 'insensitive' } },
              { submitterEmail: { contains: keyword, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.toolSubmission.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.toolSubmission.count({ where }),
    ]);

    return {
      items: items.map((s) => ({
        id: s.id,
        name: s.name,
        websiteUrl: s.websiteUrl,
        status: s.status,
        submitterEmail: s.submitterEmail,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        categoryName: s.category?.name || null,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    };
  }

  async findAdminById(id: string): Promise<SubmissionDetailDto> {
    const submission = await this.prisma.toolSubmission.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    return this.mapToDetail(submission);
  }

  async update(
    id: string,
    dto: UpdateToolSubmissionDto,
  ): Promise<SubmissionDetailDto> {
    const submission = await this.prisma.toolSubmission.findUnique({
      where: { id },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    // If changing status to reviewed states, update reviewedAt
    const isReviewedState =
      dto.status &&
      (
        [
          ToolSubmissionStatus.approved,
          ToolSubmissionStatus.rejected,
          ToolSubmissionStatus.converted,
          ToolSubmissionStatus.archived,
        ] as ToolSubmissionStatus[]
      ).includes(dto.status);

    const reviewedAt = isReviewedState ? new Date() : undefined;

    const updated = await this.prisma.toolSubmission.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        websiteUrl: dto.websiteUrl,
        logoUrl: dto.logoUrl,
        tagline: dto.tagline,
        description: dto.description,
        pricingType: dto.pricingType,
        categoryId: dto.categoryId,
        tagIds: dto.tagIds,
        submitterName: dto.submitterName,
        submitterEmail: dto.submitterEmail,
        submitterNote: dto.submitterNote,
        adminNote: dto.adminNote,
        status: dto.status,
        ...(reviewedAt ? { reviewedAt } : {}),
      },
      include: {
        category: true,
      },
    });

    return this.mapToDetail(updated);
  }

  async archive(id: string): Promise<SubmissionDetailDto> {
    return this.update(id, {
      status: ToolSubmissionStatus.archived,
    });
  }

  async convertToTool(id: string): Promise<any> {
    const submission = await this.prisma.toolSubmission.findUnique({
      where: { id },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    if (submission.status === ToolSubmissionStatus.converted) {
      throw new BadRequestException(
        'Submission has already been converted to a tool',
      );
    }

    // Double check duplicate in Tool table before converting
    const existingTool = await this.prisma.tool.findFirst({
      where: {
        websiteUrl: { equals: submission.websiteUrl, mode: 'insensitive' },
        status: { not: ToolStatus.archived },
      },
    });
    if (existingTool) {
      throw new BadRequestException(
        'A tool with this website URL already exists',
      );
    }

    // Resolve unique slug
    const baseSlug = submission.slug?.trim() || this.slugify(submission.name);
    let resolvedSlug = baseSlug;
    let counter = 1;

    while (true) {
      const toolWithSlug = await this.prisma.tool.findUnique({
        where: { slug: resolvedSlug },
      });
      if (!toolWithSlug) {
        break;
      }
      resolvedSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Prepare createTool DTO
    const createToolDto = {
      name: submission.name,
      slug: resolvedSlug,
      tagline: submission.tagline || '',
      description: submission.description || '',
      websiteUrl: submission.websiteUrl,
      logoUrl: submission.logoUrl || '',
      status: ToolStatus.draft, // Must be draft
      pricingType: submission.pricingType ?? PricingType.unknown,
      categoryIds: submission.categoryId ? [submission.categoryId] : [],
      tagIds: submission.tagIds || [],
      content: {
        overview: submission.description || '',
        features: [],
        useCases: [],
        pros: [],
        cons: [],
        pricingSummary: '',
      },
      faqs: [],
      seoMeta: {
        title: `${submission.name} - AI 工具`,
        description: submission.tagline || submission.description || '',
        keywords: [],
        canonicalUrl: '',
        ogTitle: '',
        ogDescription: '',
        ogImage: '',
      },
    };

    // Create Tool
    const createdTool = await this.toolsService.createAdminTool(createToolDto);

    // Update Submission status to converted
    await this.prisma.toolSubmission.update({
      where: { id },
      data: {
        status: ToolSubmissionStatus.converted,
        convertedToolId: createdTool.id,
        convertedAt: new Date(),
        reviewedAt: new Date(),
      },
    });

    return createdTool;
  }

  private slugify(text: string): string {
    let slug = text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug) {
      slug = 'tool';
    }
    return slug;
  }

  private parsePositiveInt(
    value: string | undefined,
    fallback: number,
  ): number {
    if (!value) return fallback;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      return fallback;
    }
    return parsed;
  }

  private mapToDetail(
    s: ToolSubmission & { category?: Category | null },
  ): SubmissionDetailDto {
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      websiteUrl: s.websiteUrl,
      logoUrl: s.logoUrl,
      tagline: s.tagline,
      description: s.description,
      pricingType: s.pricingType,
      categoryId: s.categoryId,
      tagIds: s.tagIds,
      submitterName: s.submitterName,
      submitterEmail: s.submitterEmail,
      submitterNote: s.submitterNote,
      adminNote: s.adminNote,
      status: s.status,
      convertedToolId: s.convertedToolId,
      convertedAt: s.convertedAt,
      reviewedAt: s.reviewedAt,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      category: s.category
        ? {
            id: s.category.id,
            name: s.category.name,
            slug: s.category.slug,
            description: s.category.description,
            parentId: s.category.parentId,
            sortOrder: s.category.sortOrder,
            isFeatured: s.category.isFeatured,
          }
        : null,
    };
  }
}
