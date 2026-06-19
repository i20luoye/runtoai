import { Injectable } from '@nestjs/common';
import { PricingType, Prisma, ToolStatus } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import {
  PublishQcItemDto,
  PublishQcReportDto,
  PublishQcSeverity,
} from './dto/tool-publish-qc.dto';

const publishQcToolInclude = {
  categories: { include: { category: true } },
  tags: { include: { tag: true } },
  content: true,
  faqs: true,
  seoMeta: true,
} satisfies Prisma.ToolInclude;

type PublishQcTool = Prisma.ToolGetPayload<{
  include: typeof publishQcToolInclude;
}>;

type AiDraftReviewSource = {
  reviewNotes: string | null;
  riskFlags: unknown;
  uncertainFields: unknown;
  status: string;
};

@Injectable()
export class ToolsPublishQcService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublishQcReport(toolId: string): Promise<PublishQcReportDto> {
    const tool = await this.prisma.tool.findUnique({
      where: { id: toolId },
      include: publishQcToolInclude,
    });

    if (!tool) {
      const blockers = [
        this.item(
          'tool.missing',
          'Tool 不存在',
          'blocker',
          '未找到对应的 Tool，无法进行发布前 QC。',
          'id',
        ),
      ];

      return this.report(toolId, 'missing', blockers, [], []);
    }

    const [slugConflict, aiDraftSource] = await Promise.all([
      tool.slug
        ? this.prisma.tool.findFirst({
            where: { slug: tool.slug, NOT: { id: tool.id } },
            select: { id: true },
          })
        : Promise.resolve(null),
      this.findAiDraftSource(tool.id),
    ]);

    const blockers: PublishQcItemDto[] = [];
    const warnings: PublishQcItemDto[] = [];
    const passed: PublishQcItemDto[] = [];

    this.checkStatus(tool, blockers, passed);
    this.checkRequiredText(tool.name, {
      key: 'name',
      label: '工具名称',
      field: 'name',
      blockers,
      passed,
    });
    this.checkSlug(tool, slugConflict, blockers, passed);
    this.checkRequiredText(tool.websiteUrl, {
      key: 'website',
      label: '官网地址',
      field: 'websiteUrl',
      blockers,
      passed,
    });
    this.checkLengthWarning(tool.tagline, {
      key: 'tagline',
      label: '一句话简介',
      field: 'tagline',
      min: 12,
      max: 120,
      blockers,
      warnings,
      passed,
    });
    this.checkPricing(tool, blockers, passed);
    this.checkRelations(tool, blockers, warnings, passed);
    this.checkContent(tool, blockers, warnings, passed);
    this.checkFaqs(tool, blockers, warnings, passed);
    this.checkSeo(tool, blockers, warnings, passed);
    this.checkAiDraftSource(aiDraftSource, blockers, warnings, passed);

    return this.report(tool.id, tool.status, blockers, warnings, passed);
  }

  private async findAiDraftSource(
    toolId: string,
  ): Promise<AiDraftReviewSource | null> {
    const prismaWithDrafts = this.prisma as unknown as {
      aiExtractionDraft?: {
        findFirst(args: unknown): Promise<AiDraftReviewSource | null>;
      };
    };

    if (!prismaWithDrafts.aiExtractionDraft) {
      return null;
    }

    return prismaWithDrafts.aiExtractionDraft.findFirst({
      where: { approvedToolId: toolId },
      select: {
        reviewNotes: true,
        riskFlags: true,
        uncertainFields: true,
        status: true,
      },
    });
  }

  private checkStatus(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (tool.status === ToolStatus.published) {
      passed.push(
        this.item(
          'status.published',
          '已发布状态',
          'pass',
          'Tool 当前已是 published。允许对其运行日常只读 QC。',
          'status',
        ),
      );
      return;
    }

    if (tool.status !== ToolStatus.draft) {
      blockers.push(
        this.item(
          'status.not_draft',
          '草稿状态',
          'blocker',
          `当前状态为 ${tool.status}，只有 draft 或 published Tool 可以进入 QC。`,
          'status',
        ),
      );
      return;
    }

    passed.push(
      this.item(
        'status.draft',
        '草稿状态',
        'pass',
        'Tool 当前仍为 draft。',
        'status',
      ),
    );
  }

  private checkRequiredText(
    value: string | null | undefined,
    options: {
      key: string;
      label: string;
      field: string;
      blockers: PublishQcItemDto[];
      passed: PublishQcItemDto[];
    },
  ) {
    if (!this.hasText(value)) {
      options.blockers.push(
        this.item(
          `${options.key}.missing`,
          options.label,
          'blocker',
          `${options.label}缺失，发布前必须补齐。`,
          options.field,
        ),
      );
      return;
    }

    options.passed.push(
      this.item(
        `${options.key}.present`,
        options.label,
        'pass',
        `${options.label}已填写。`,
        options.field,
      ),
    );
  }

  private checkSlug(
    tool: PublishQcTool,
    slugConflict: { id: string } | null,
    blockers: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!this.hasText(tool.slug)) {
      blockers.push(
        this.item(
          'slug.missing',
          'slug',
          'blocker',
          'slug 缺失，发布前必须补齐。',
          'slug',
        ),
      );
      return;
    }

    if (slugConflict) {
      blockers.push(
        this.item(
          'slug.conflict',
          'slug 唯一性',
          'blocker',
          'slug 已被其他 Tool 使用，发布前必须调整。',
          'slug',
        ),
      );
      return;
    }

    passed.push(
      this.item(
        'slug.unique',
        'slug 唯一性',
        'pass',
        'slug 已填写且未发现冲突。',
        'slug',
      ),
    );
  }

  private checkLengthWarning(
    value: string | null | undefined,
    options: {
      key: string;
      label: string;
      field: string;
      min: number;
      max: number;
      blockers: PublishQcItemDto[];
      warnings: PublishQcItemDto[];
      passed: PublishQcItemDto[];
    },
  ) {
    const trimmed = value?.trim() ?? '';

    if (!trimmed) {
      options.blockers.push(
        this.item(
          `${options.key}.missing`,
          options.label,
          'blocker',
          `${options.label}缺失，发布前必须补齐。`,
          options.field,
        ),
      );
      return;
    }

    if (trimmed.length < options.min || trimmed.length > options.max) {
      options.warnings.push(
        this.item(
          `${options.key}.length`,
          options.label,
          'warning',
          `${options.label}长度建议控制在 ${options.min}-${options.max} 个字符。`,
          options.field,
        ),
      );
      return;
    }

    options.passed.push(
      this.item(
        `${options.key}.present`,
        options.label,
        'pass',
        `${options.label}已填写且长度合理。`,
        options.field,
      ),
    );
  }

  private checkPricing(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!Object.values(PricingType).includes(tool.pricingType)) {
      blockers.push(
        this.item(
          'pricing.invalid',
          '定价类型',
          'blocker',
          'pricingType 缺失或不是合法值。',
          'pricingType',
        ),
      );
      return;
    }

    passed.push(
      this.item(
        'pricing.valid',
        '定价类型',
        'pass',
        `pricingType 为 ${tool.pricingType}。`,
        'pricingType',
      ),
    );
  }

  private checkRelations(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!tool.categories.length) {
      blockers.push(
        this.item(
          'categories.missing',
          '分类',
          'blocker',
          '发布前至少需要关联一个人工确认的分类。',
          'categories',
        ),
      );
    } else {
      passed.push(
        this.item(
          'categories.present',
          '分类',
          'pass',
          '已关联分类。',
          'categories',
        ),
      );
    }

    if (!tool.tags.length) {
      warnings.push(
        this.item(
          'tags.missing',
          '标签',
          'warning',
          '尚未关联标签，建议补充人工确认的标签。',
          'tags',
        ),
      );
    } else {
      passed.push(
        this.item('tags.present', '标签', 'pass', '已关联标签。', 'tags'),
      );
    }
  }

  private checkContent(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    const content = tool.content;
    if (!content) {
      blockers.push(
        this.item(
          'content.missing',
          'ToolContent',
          'blocker',
          'ToolContent 缺失，发布前必须补齐详情内容。',
          'content',
        ),
      );
      return;
    }

    passed.push(
      this.item(
        'content.present',
        'ToolContent',
        'pass',
        'ToolContent 已创建。',
        'content',
      ),
    );

    if (!this.hasText(content.overview)) {
      blockers.push(
        this.item(
          'content.overview_missing',
          '主体介绍',
          'blocker',
          'ToolContent.overview 缺失，发布前必须补齐主体介绍。',
          'content.overview',
        ),
      );
    } else {
      passed.push(
        this.item(
          'content.overview_present',
          '主体介绍',
          'pass',
          '主体介绍已填写。',
          'content.overview',
        ),
      );
    }

    this.warnIfEmptyArray(
      content.features,
      'content.features_empty',
      'features',
      'features 为空，建议补充可核实功能点。',
      warnings,
    );
    this.warnIfEmptyArray(
      content.useCases,
      'content.use_cases_empty',
      'useCases',
      'useCases 为空，建议补充使用场景。',
      warnings,
    );
    this.warnIfEmptyArray(
      content.pros,
      'content.pros_empty',
      'pros',
      'pros 为空，建议补充人工确认的优点。',
      warnings,
    );
    this.warnIfEmptyArray(
      content.cons,
      'content.cons_empty',
      'cons',
      'cons 为空，建议补充人工确认的限制或注意事项。',
      warnings,
    );

    const pricingSummary = content.pricingSummary?.trim() ?? '';
    if (pricingSummary.length < 10) {
      warnings.push(
        this.item(
          'content.pricing_summary_short',
          '定价摘要',
          'warning',
          'pricingSummary 为空或过短，建议补充保守定价说明。',
          'content.pricingSummary',
        ),
      );
    } else {
      passed.push(
        this.item(
          'content.pricing_summary_present',
          '定价摘要',
          'pass',
          'pricingSummary 已填写。',
          'content.pricingSummary',
        ),
      );
    }
  }

  private checkFaqs(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!tool.faqs.length) {
      warnings.push(
        this.item(
          'faqs.empty',
          'FAQ',
          'warning',
          'FAQ 数量为 0，建议补充已人工确认的 FAQ。',
          'faqs',
        ),
      );
      return;
    }

    const invalidFaq = tool.faqs.find(
      (faq) => !this.hasText(faq.question) || !this.hasText(faq.answer),
    );

    if (invalidFaq) {
      blockers.push(
        this.item(
          'faq.invalid',
          'FAQ 完整性',
          'blocker',
          '存在 FAQ question 或 answer 缺失，发布前必须修正。',
          'faqs',
        ),
      );
      return;
    }

    passed.push(
      this.item('faqs.valid', 'FAQ 完整性', 'pass', 'FAQ 结构完整。', 'faqs'),
    );
  }

  private checkSeo(
    tool: PublishQcTool,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!tool.seoMeta) {
      blockers.push(
        this.item(
          'seo.missing',
          'SEO 元数据',
          'blocker',
          'SeoMeta 缺失，发布前必须补齐 title 和 description。',
          'seoMeta',
        ),
      );
      return;
    }

    if (
      !this.hasText(tool.seoMeta.title) ||
      !this.hasText(tool.seoMeta.description)
    ) {
      blockers.push(
        this.item(
          'seo.missing',
          'SEO 元数据',
          'blocker',
          'SeoMeta title 或 description 缺失。',
          'seoMeta',
        ),
      );
      return;
    }

    this.checkSeoLength(
      tool.seoMeta.title,
      'seo.title_length',
      'SEO title',
      'seoMeta.title',
      12,
      70,
      warnings,
    );
    this.checkSeoLength(
      tool.seoMeta.description,
      'seo.description_length',
      'SEO description',
      'seoMeta.description',
      40,
      160,
      warnings,
    );

    passed.push(
      this.item(
        'seo.present',
        'SEO 元数据',
        'pass',
        'SeoMeta 已填写。',
        'seoMeta',
      ),
    );
  }

  private checkAiDraftSource(
    source: AiDraftReviewSource | null,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ) {
    if (!source) {
      return;
    }

    const riskFlags = this.asArray(source.riskFlags);
    const uncertainFields = this.asArray(source.uncertainFields);
    const hasReviewNotes = this.hasText(source.reviewNotes);

    if (['rejected', 'blocked_risk'].includes(source.status)) {
      blockers.push(
        this.item(
          'ai_draft.blocked_source',
          'AI Draft 风险来源',
          'blocker',
          `来源 AI Draft 当前状态为 ${source.status}，发布前必须重新审核。`,
          'aiDraft.status',
        ),
      );
    }

    if (!hasReviewNotes) {
      warnings.push(
        this.item(
          'ai_draft.review_notes_missing',
          '人工审核备注',
          'warning',
          '该 Tool 来自 AI Draft，但缺少人工 reviewNotes。',
          'aiDraft.reviewNotes',
        ),
      );
    }

    if (riskFlags.length && !hasReviewNotes) {
      warnings.push(
        this.item(
          'ai_draft.risk_flags_unhandled',
          'riskFlags 处理说明',
          'warning',
          '来源 AI Draft 存在 riskFlags，但缺少处理说明。',
          'aiDraft.riskFlags',
        ),
      );
    }

    if (uncertainFields.length && !hasReviewNotes) {
      warnings.push(
        this.item(
          'ai_draft.uncertain_fields_unhandled',
          'uncertainFields 处理说明',
          'warning',
          '来源 AI Draft 存在 uncertainFields，但缺少处理说明。',
          'aiDraft.uncertainFields',
        ),
      );
    }

    if (!riskFlags.length && !uncertainFields.length && hasReviewNotes) {
      passed.push(
        this.item(
          'ai_draft.reviewed',
          'AI Draft 审核记录',
          'pass',
          '来源 AI Draft 已有人工审核说明，且未发现遗留风险项。',
          'aiDraft',
        ),
      );
    }
  }

  private checkSeoLength(
    value: string | null | undefined,
    key: string,
    label: string,
    field: string,
    min: number,
    max: number,
    warnings: PublishQcItemDto[],
  ) {
    const length = value?.trim().length ?? 0;
    if (length < min || length > max) {
      warnings.push(
        this.item(
          key,
          label,
          'warning',
          `${label} 长度建议控制在 ${min}-${max} 个字符。`,
          field,
        ),
      );
    }
  }

  private warnIfEmptyArray(
    value: string[],
    key: string,
    label: string,
    message: string,
    warnings: PublishQcItemDto[],
  ) {
    if (!value.length) {
      warnings.push(
        this.item(key, label, 'warning', message, `content.${label}`),
      );
    }
  }

  private report(
    toolId: string,
    status: string,
    blockers: PublishQcItemDto[],
    warnings: PublishQcItemDto[],
    passed: PublishQcItemDto[],
  ): PublishQcReportDto {
    return {
      toolId,
      status,
      canPublish: blockers.length === 0,
      blockerCount: blockers.length,
      warningCount: warnings.length,
      passCount: passed.length,
      blockers,
      warnings,
      passed,
    };
  }

  private item(
    key: string,
    label: string,
    severity: PublishQcSeverity,
    message: string,
    field?: string,
  ): PublishQcItemDto {
    return { key, label, severity, message, field };
  }

  private hasText(value: string | null | undefined) {
    return Boolean(value?.trim());
  }

  private asArray(value: unknown): unknown[] {
    return Array.isArray(value) ? value.filter(Boolean) : [];
  }
}
