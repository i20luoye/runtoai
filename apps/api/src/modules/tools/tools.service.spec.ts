import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PricingType, ToolStatus } from '@prisma/client';

import { ToolsService } from './tools.service';

const currentAdmin = {
  id: 'admin-1',
  email: 'superadmin@runtoai.cn',
  name: 'RunToAI Super Admin',
  role: 'super_admin',
};

const editorAdmin = {
  ...currentAdmin,
  id: 'admin-2',
  email: 'editor@runtoai.cn',
  role: 'editor',
};

const completeDraftTool = {
  id: 'tool-1',
  name: 'Run Writer',
  slug: 'run-writer',
  tagline: 'Generate marketing copy quickly',
  description: 'An AI writing tool for content teams',
  websiteUrl: 'https://example.com/run-writer',
  logoUrl: null,
  status: ToolStatus.draft,
  pricingType: PricingType.freemium,
  isFeatured: false,
  publishedAt: null,
  createdAt: new Date('2026-06-16T00:00:00.000Z'),
  updatedAt: new Date('2026-06-17T00:00:00.000Z'),
  categories: [{ category: { id: 'cat-1', name: 'Writing' } }],
  tags: [{ tag: { id: 'tag-1', name: 'Copywriting' } }],
  content: {
    overview: 'Useful for writing and editing.',
    features: ['Long-form generation'],
    useCases: ['Marketing copy'],
    pros: ['Easy to start'],
    cons: ['Advanced features are paid'],
    pricingSummary: 'Free plan plus paid upgrades.',
  },
  faqs: [
    {
      question: 'Is it free?',
      answer: 'It offers a free allowance.',
      sortOrder: 0,
    },
  ],
  seoMeta: {
    title: 'Run Writer - AI writing tool - RunToAI',
    description: 'Run Writer helps content teams draft and edit copy.',
    keywords: ['AI writing'],
    canonicalUrl: null,
    ogTitle: null,
    ogDescription: null,
    ogImage: null,
  },
};

const cleanReport = {
  toolId: 'tool-1',
  status: 'draft',
  canPublish: true,
  blockerCount: 0,
  warningCount: 0,
  passCount: 10,
  blockers: [],
  warnings: [],
  passed: [],
};

type ToolUpdateArgs = {
  where: { id: string };
  data: { status: ToolStatus; publishedAt: Date };
};

type AdminLogCreateArgs = {
  data: {
    adminId: string;
    action: string;
    entityType: string;
    entityId: string;
    metadata: {
      oldStatus: string;
      newStatus: string;
      blockerCount: number;
      warningCount: number;
      reviewNotes?: string | null;
    };
  };
};

describe('ToolsService manual publish', () => {
  const toolFindUnique = jest.fn();
  const toolUpdate = jest.fn();
  const adminLogCreate = jest.fn();
  const categoryCreate = jest.fn();
  const tagCreate = jest.fn();
  const toolContentUpdate = jest.fn();
  const toolFaqCreate = jest.fn();
  const seoMetaUpdate = jest.fn();
  const transaction = jest.fn();
  const prisma = {
    tool: {
      findUnique: toolFindUnique,
    },
    category: {
      create: categoryCreate,
    },
    tag: {
      create: tagCreate,
    },
    toolContent: {
      update: toolContentUpdate,
    },
    toolFaq: {
      create: toolFaqCreate,
    },
    seoMeta: {
      update: seoMetaUpdate,
    },
    $transaction: transaction,
  };
  const searchSyncService = {
    syncTool: jest.fn(),
  };
  const publishQcService = {
    getPublishQcReport: jest.fn(),
  };
  let service: ToolsService;

  beforeEach(() => {
    jest.resetAllMocks();
    transaction.mockImplementation(
      async (
        callback: (tx: {
          tool: { update: typeof toolUpdate };
          adminLog: { create: typeof adminLogCreate };
        }) => Promise<unknown>,
      ) =>
        callback({
          tool: { update: toolUpdate },
          adminLog: { create: adminLogCreate },
        }),
    );
    toolFindUnique.mockResolvedValue(completeDraftTool);
    toolUpdate.mockResolvedValue({
      ...completeDraftTool,
      status: ToolStatus.published,
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });
    publishQcService.getPublishQcReport.mockResolvedValue(cleanReport);
    service = new ToolsService(
      prisma as never,
      searchSyncService as never,
      publishQcService as never,
    );
  });

  it('publishes a draft tool, writes AdminLog, and syncs search', async () => {
    const result = await service.publishAdminTool(
      'tool-1',
      { confirm: true },
      currentAdmin,
    );

    expect(result).toEqual({
      toolId: 'tool-1',
      oldStatus: 'draft',
      newStatus: 'published',
      publishedAt: '2026-06-18T00:00:00.000Z',
    });
    const updateCall = toolUpdate.mock.lastCall as [ToolUpdateArgs] | undefined;
    const logCall = adminLogCreate.mock.lastCall as
      | [AdminLogCreateArgs]
      | undefined;

    expect(updateCall?.[0].where).toEqual({ id: 'tool-1' });
    expect(updateCall?.[0].data.status).toBe(ToolStatus.published);
    expect(updateCall?.[0].data.publishedAt).toBeInstanceOf(Date);
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        adminId: 'admin-1',
        action: 'publish_tool',
        entityType: 'tool',
        entityId: 'tool-1',
      }),
    );
    expect(logCall?.[0].data.metadata).toEqual(
      expect.objectContaining({
        oldStatus: 'draft',
        newStatus: 'published',
        blockerCount: 0,
        warningCount: 0,
      }),
    );
    expect(searchSyncService.syncTool).toHaveBeenCalledWith(
      expect.objectContaining({ status: ToolStatus.published }),
    );
  });

  it('rejects non-super_admin users', async () => {
    await expect(
      service.publishAdminTool('tool-1', { confirm: true }, editorAdmin),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects missing confirmation', async () => {
    await expect(
      service.publishAdminTool('tool-1', { confirm: false }, currentAdmin),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects non-draft tools', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...completeDraftTool,
      status: ToolStatus.published,
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });

    await expect(
      service.publishAdminTool('tool-1', { confirm: true }, currentAdmin),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects QC blockers', async () => {
    publishQcService.getPublishQcReport.mockResolvedValueOnce({
      ...cleanReport,
      canPublish: false,
      blockerCount: 1,
      blockers: [{ key: 'website.missing' }],
    });

    await expect(
      service.publishAdminTool('tool-1', { confirm: true }, currentAdmin),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('requires review notes when QC returns warnings', async () => {
    publishQcService.getPublishQcReport.mockResolvedValueOnce({
      ...cleanReport,
      warningCount: 1,
      warnings: [{ key: 'faqs.empty' }],
    });

    await expect(
      service.publishAdminTool('tool-1', { confirm: true }, currentAdmin),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('allows warnings when review notes are provided', async () => {
    const reviewNotes = 'FAQ reviewed and intentionally hidden for launch.';

    publishQcService.getPublishQcReport.mockResolvedValueOnce({
      ...cleanReport,
      warningCount: 1,
      warnings: [{ key: 'faqs.empty' }],
    });

    await service.publishAdminTool(
      'tool-1',
      { confirm: true, reviewNotes },
      currentAdmin,
    );

    expect(toolUpdate).toHaveBeenCalled();
    const logCall = adminLogCreate.mock.lastCall as
      | [AdminLogCreateArgs]
      | undefined;

    expect(logCall?.[0].data.metadata.warningCount).toBe(1);
    expect(logCall?.[0].data.metadata.reviewNotes).toBe(reviewNotes);
  });

  it('does not modify content, FAQ, SEO, category, or tag records', async () => {
    await service.publishAdminTool('tool-1', { confirm: true }, currentAdmin);

    expect(toolContentUpdate).not.toHaveBeenCalled();
    expect(toolFaqCreate).not.toHaveBeenCalled();
    expect(seoMetaUpdate).not.toHaveBeenCalled();
    expect(categoryCreate).not.toHaveBeenCalled();
    expect(tagCreate).not.toHaveBeenCalled();
  });
});
