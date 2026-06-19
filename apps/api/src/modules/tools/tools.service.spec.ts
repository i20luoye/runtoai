import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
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
  reviewRequired: false,
  lastEditedAfterPublishAt: null,
  lastReviewedAt: null,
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
  const adminLogFindUnique = jest.fn();
  const adminLogUpdate = jest.fn();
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
    adminLog: {
      create: adminLogCreate,
      findUnique: adminLogFindUnique,
      update: adminLogUpdate,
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
    syncToolStrict: jest.fn(),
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
    adminLogCreate.mockResolvedValue({ id: 'log-publish-1' });
    adminLogFindUnique.mockResolvedValue({
      metadata: { searchSyncStatus: 'pending' },
    });
    adminLogUpdate.mockResolvedValue(undefined);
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
      searchSyncStatus: 'synced',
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
        searchSyncStatus: 'pending',
      }),
    );
    expect(searchSyncService.syncToolStrict).toHaveBeenCalledWith(
      expect.objectContaining({ status: ToolStatus.published }),
    );
    // AdminLog should be updated with final searchSyncStatus=synced
    const logUpdateCall = adminLogUpdate.mock.lastCall as
      | [
          {
            where: { id: string };
            data: { metadata: { searchSyncStatus: string } };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].where.id).toBe('log-publish-1');
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('synced');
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

  it('returns searchSyncStatus=failed and does not roll back when publish sync fails', async () => {
    const syncError = new Error('Typesense upsert failed');
    searchSyncService.syncToolStrict.mockRejectedValueOnce(syncError);

    const result = await service.publishAdminTool(
      'tool-1',
      { confirm: true },
      currentAdmin,
    );

    expect(result.searchSyncStatus).toBe('failed');
    expect(result.searchSyncError).toBe('Typesense upsert failed');
    expect(result.newStatus).toBe('published');
    expect(toolUpdate).toHaveBeenCalled();
    expect(adminLogCreate).toHaveBeenCalled();
  });

  it('persists searchSyncStatus=failed to AdminLog metadata when publish sync fails', async () => {
    const syncError = new Error('Typesense upsert failed');
    searchSyncService.syncToolStrict.mockRejectedValueOnce(syncError);

    await service.publishAdminTool('tool-1', { confirm: true }, currentAdmin);

    const logUpdateCall = adminLogUpdate.mock.lastCall as
      | [
          {
            where: { id: string };
            data: {
              metadata: { searchSyncStatus: string; searchSyncError?: string };
            };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].where.id).toBe('log-publish-1');
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('failed');
    expect(logUpdateCall?.[0].data.metadata.searchSyncError).toBe(
      'Typesense upsert failed',
    );
  });
});

describe('ToolsService create/update publish bypass prevention', () => {
  const toolFindUnique = jest.fn();
  const toolCreate = jest.fn();
  const toolUpdate = jest.fn();
  const adminLogCreate = jest.fn();
  const transaction = jest.fn();
  const prisma = {
    tool: {
      findUnique: toolFindUnique,
      create: toolCreate,
      update: toolUpdate,
    },
    adminLog: {
      create: adminLogCreate,
    },
    $transaction: transaction,
  };
  const searchSyncService = {
    syncTool: jest.fn(),
    syncToolStrict: jest.fn(),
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
    service = new ToolsService(
      prisma as never,
      searchSyncService as never,
      publishQcService as never,
    );
  });

  const baseCreateDto = {
    name: 'Run Writer',
    slug: 'run-writer',
    websiteUrl: 'https://example.com/run-writer',
    pricingType: 'freemium' as const,
    categoryIds: ['cat-1'],
    tagIds: ['tag-1'],
  };

  const baseUpdateDto = {
    name: 'Run Writer Updated',
    pricingType: 'paid' as const,
  };

  it('createAdminTool rejects status=published', async () => {
    await expect(
      service.createAdminTool({ ...baseCreateDto, status: 'published' }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolCreate).not.toHaveBeenCalled();
  });

  it('createAdminTool allows status=draft', async () => {
    toolCreate.mockResolvedValue({ ...completeDraftTool, status: 'draft' });

    const result = await service.createAdminTool({
      ...baseCreateDto,
      status: 'draft',
    });

    expect(result.status).toBe('draft');
    expect(toolCreate).toHaveBeenCalled();
    const createCall = toolCreate.mock.lastCall as
      | [{ data: { status: string; publishedAt?: Date } }]
      | undefined;
    expect(createCall?.[0].data.status).toBe('draft');
    expect(createCall?.[0].data.publishedAt).toBeUndefined();
  });

  it('createAdminTool defaults to draft when status is omitted', async () => {
    toolCreate.mockResolvedValue({ ...completeDraftTool, status: 'draft' });

    await service.createAdminTool(baseCreateDto);

    const createCall = toolCreate.mock.lastCall as
      | [{ data: { status: string } }]
      | undefined;
    expect(createCall?.[0].data.status).toBe('draft');
  });

  it('updateAdminTool rejects status=published for a draft tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.draft });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'published',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=published for a pending_review tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.pending_review });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'published',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=published for a rejected tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.rejected });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'published',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=published for an archived tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.archived });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'published',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool allows status=published when tool is already published (content edit)', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });
    toolUpdate.mockResolvedValue({
      ...completeDraftTool,
      status: ToolStatus.published,
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });

    const result = await service.updateAdminTool('tool-1', {
      ...baseUpdateDto,
      status: 'published',
    });

    expect(result.status).toBe('published');
    expect(toolUpdate).toHaveBeenCalled();
    const updateCall = toolUpdate.mock.lastCall as
      | [{ data: { status: string; publishedAt?: Date | null } }]
      | undefined;
    expect(updateCall?.[0].data.status).toBe('published');
    expect(updateCall?.[0].data.publishedAt).toBeUndefined();
  });

  it('updateAdminTool does not write publish_tool AdminLog', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });
    toolUpdate.mockResolvedValue({
      ...completeDraftTool,
      status: ToolStatus.published,
    });

    await service.updateAdminTool('tool-1', {
      ...baseUpdateDto,
      status: 'published',
    });

    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('updateAdminTool allows non-published status changes without publishedAt', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.draft });
    toolUpdate.mockResolvedValue({
      ...completeDraftTool,
      status: ToolStatus.archived,
    });

    await service.updateAdminTool('tool-1', {
      ...baseUpdateDto,
      status: 'archived',
    });

    expect(toolUpdate).toHaveBeenCalled();
    const updateCall = toolUpdate.mock.lastCall as
      | [{ data: { status: string; publishedAt?: Date | null } }]
      | undefined;
    expect(updateCall?.[0].data.status).toBe('archived');
    expect(updateCall?.[0].data.publishedAt).toBeUndefined();
  });

  it('updateAdminTool rejects status=archived for a published tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'archived',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=draft for a published tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'draft',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=rejected for a published tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'rejected',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool rejects status=pending_review for a published tool', async () => {
    toolFindUnique.mockResolvedValue({ status: ToolStatus.published });

    await expect(
      service.updateAdminTool('tool-1', {
        ...baseUpdateDto,
        status: 'pending_review',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool throws NotFound when tool does not exist and status=archived', async () => {
    toolFindUnique.mockResolvedValue(null);

    await expect(
      service.updateAdminTool('missing-tool', {
        ...baseUpdateDto,
        status: 'archived',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('updateAdminTool throws NotFound when tool does not exist and status=published', async () => {
    toolFindUnique.mockResolvedValue(null);

    await expect(
      service.updateAdminTool('missing-tool', {
        ...baseUpdateDto,
        status: 'published',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });
});

const publishedTool = {
  ...completeDraftTool,
  status: ToolStatus.published,
  publishedAt: new Date('2026-06-18T00:00:00.000Z'),
};

type UnpublishToolUpdateArgs = {
  where: { id: string };
  data: { status: ToolStatus; publishedAt: null };
};

type UnpublishAdminLogCreateArgs = {
  data: {
    adminId: string;
    action: string;
    entityType: string;
    entityId: string;
    metadata: {
      oldStatus: string;
      newStatus: string;
      oldPublishedAt: string | null;
      unpublishedAt: string;
      reviewNotes: string;
    };
  };
};

describe('ToolsService manual unpublish', () => {
  const toolFindUnique = jest.fn();
  const toolUpdate = jest.fn();
  const adminLogCreate = jest.fn();
  const adminLogFindUnique = jest.fn();
  const adminLogUpdate = jest.fn();
  const transaction = jest.fn();
  const prisma = {
    tool: {
      findUnique: toolFindUnique,
    },
    adminLog: {
      create: adminLogCreate,
      findUnique: adminLogFindUnique,
      update: adminLogUpdate,
    },
    $transaction: transaction,
  };
  const searchSyncService = {
    syncTool: jest.fn(),
    syncToolStrict: jest.fn(),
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
    toolFindUnique.mockResolvedValue(publishedTool);
    toolUpdate.mockResolvedValue({
      ...publishedTool,
      status: ToolStatus.archived,
      publishedAt: null,
    });
    adminLogCreate.mockResolvedValue({ id: 'log-unpublish-1' });
    adminLogFindUnique.mockResolvedValue({
      metadata: { searchSyncStatus: 'pending' },
    });
    adminLogUpdate.mockResolvedValue(undefined);
    service = new ToolsService(
      prisma as never,
      searchSyncService as never,
      publishQcService as never,
    );
  });

  it('unpublishes a published tool, writes AdminLog, and syncs search', async () => {
    const reviewNotes = 'Product discontinued by vendor.';
    const result = await service.unpublishAdminTool(
      'tool-1',
      { confirm: true, reviewNotes },
      currentAdmin,
    );

    expect(result.toolId).toBe('tool-1');
    expect(result.oldStatus).toBe('published');
    expect(result.newStatus).toBe('archived');
    expect(result.searchSyncStatus).toBe('synced');
    expect(result.searchSyncError).toBeUndefined();
    expect(result.unpublishedAt).toEqual(expect.any(String));

    const updateCall = toolUpdate.mock.lastCall as
      | [UnpublishToolUpdateArgs]
      | undefined;
    expect(updateCall?.[0].where).toEqual({ id: 'tool-1' });
    expect(updateCall?.[0].data.status).toBe(ToolStatus.archived);
    expect(updateCall?.[0].data.publishedAt).toBeNull();

    const logCall = adminLogCreate.mock.lastCall as
      | [UnpublishAdminLogCreateArgs]
      | undefined;
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        adminId: 'admin-1',
        action: 'unpublish_tool',
        entityType: 'tool',
        entityId: 'tool-1',
      }),
    );
    expect(logCall?.[0].data.metadata).toEqual(
      expect.objectContaining({
        oldStatus: 'published',
        newStatus: 'archived',
        oldPublishedAt: '2026-06-18T00:00:00.000Z',
        reviewNotes,
        searchSyncStatus: 'pending',
      }),
    );
    expect(logCall?.[0].data.metadata.unpublishedAt).toEqual(
      expect.any(String),
    );
    expect(searchSyncService.syncToolStrict).toHaveBeenCalledWith(
      expect.objectContaining({ status: ToolStatus.archived }),
    );
    // AdminLog should be updated with final searchSyncStatus=synced
    const logUpdateCall = adminLogUpdate.mock.lastCall as
      | [
          {
            where: { id: string };
            data: { metadata: { searchSyncStatus: string } };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].where.id).toBe('log-unpublish-1');
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('synced');
  });

  it('rejects non-super_admin users', async () => {
    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'reason' },
        editorAdmin,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects missing confirmation', async () => {
    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: false, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects missing reviewNotes', async () => {
    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: '' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only reviewNotes', async () => {
    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: '   ' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects draft tools', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...publishedTool,
      status: ToolStatus.draft,
      publishedAt: null,
    });

    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('rejects archived tools', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...publishedTool,
      status: ToolStatus.archived,
      publishedAt: null,
    });

    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('rejects pending_review tools', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...publishedTool,
      status: ToolStatus.pending_review,
      publishedAt: null,
    });

    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('rejects rejected tools', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...publishedTool,
      status: ToolStatus.rejected,
      publishedAt: null,
    });

    await expect(
      service.unpublishAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(toolUpdate).not.toHaveBeenCalled();
  });

  it('throws NotFound when tool does not exist', async () => {
    toolFindUnique.mockResolvedValueOnce(null);

    await expect(
      service.unpublishAdminTool(
        'missing-tool',
        { confirm: true, reviewNotes: 'reason' },
        currentAdmin,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('returns searchSyncStatus=failed and does not roll back when sync fails', async () => {
    const syncError = new Error('Typesense connection refused');
    searchSyncService.syncToolStrict.mockRejectedValueOnce(syncError);

    const result = await service.unpublishAdminTool(
      'tool-1',
      { confirm: true, reviewNotes: 'reason' },
      currentAdmin,
    );

    expect(result.searchSyncStatus).toBe('failed');
    expect(result.searchSyncError).toBe('Typesense connection refused');
    expect(result.newStatus).toBe('archived');
    expect(toolUpdate).toHaveBeenCalled();
    expect(adminLogCreate).toHaveBeenCalled();
    // AdminLog should be updated with searchSyncStatus=failed
    const logUpdateCall = adminLogUpdate.mock.lastCall as
      | [
          {
            where: { id: string };
            data: {
              metadata: { searchSyncStatus: string; searchSyncError?: string };
            };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].where.id).toBe('log-unpublish-1');
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('failed');
    expect(logUpdateCall?.[0].data.metadata.searchSyncError).toBe(
      'Typesense connection refused',
    );
  });

  it('sets publishedAt to null in the update data', async () => {
    await service.unpublishAdminTool(
      'tool-1',
      { confirm: true, reviewNotes: 'reason' },
      currentAdmin,
    );

    const updateCall = toolUpdate.mock.lastCall as
      | [UnpublishToolUpdateArgs]
      | undefined;
    expect(updateCall?.[0].data.publishedAt).toBeNull();
    expect(updateCall?.[0].data.status).toBe(ToolStatus.archived);
  });

  it('does not run publish QC', async () => {
    await service.unpublishAdminTool(
      'tool-1',
      { confirm: true, reviewNotes: 'reason' },
      currentAdmin,
    );

    expect(publishQcService.getPublishQcReport).not.toHaveBeenCalled();
  });
});

describe('ToolsService published edit QC & Re-review', () => {
  const toolFindUnique = jest.fn();
  const toolUpdate = jest.fn();
  const adminLogCreate = jest.fn();
  const adminLogFindUnique = jest.fn();
  const adminLogUpdate = jest.fn();
  const transaction = jest.fn();
  const prisma = {
    tool: {
      findUnique: toolFindUnique,
      update: toolUpdate,
    },
    adminLog: {
      create: adminLogCreate,
      findUnique: adminLogFindUnique,
      update: adminLogUpdate,
    },
    $transaction: transaction,
  };
  const searchSyncService = {
    syncTool: jest.fn(),
    syncToolStrict: jest.fn(),
  };
  const publishQcService = {
    getPublishQcReport: jest.fn(),
  };
  let service: ToolsService;

  const publishedTool = {
    ...completeDraftTool,
    status: ToolStatus.published,
    publishedAt: new Date('2026-06-18T00:00:00.000Z'),
  };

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
    service = new ToolsService(
      prisma as never,
      searchSyncService as never,
      publishQcService as never,
    );
  });

  describe('updateAdminTool (edit)', () => {
    it('sets reviewRequired=true, updates lastEditedAfterPublishAt, writes AdminLog, and syncs search when editing published tool', async () => {
      toolFindUnique.mockResolvedValueOnce(publishedTool);
      toolUpdate.mockResolvedValueOnce({
        ...publishedTool,
        name: 'Updated Writer',
        reviewRequired: true,
        lastEditedAfterPublishAt: new Date(),
      });
      adminLogCreate.mockResolvedValueOnce({ id: 'log-edit-1' });

      const result = await service.updateAdminTool(
        'tool-1',
        { name: 'Updated Writer' },
        currentAdmin,
      );

      expect(result.name).toBe('Updated Writer');
      expect(result.reviewRequired).toBe(true);
      expect(result.lastEditedAfterPublishAt).toBeInstanceOf(Date);
      const updateCall = toolUpdate.mock.lastCall as
        | [
            {
              where: { id: string };
              data: {
                name: string;
                reviewRequired: boolean;
                lastEditedAfterPublishAt: Date;
              };
            },
          ]
        | undefined;
      expect(updateCall?.[0].where.id).toBe('tool-1');
      expect(updateCall?.[0].data.name).toBe('Updated Writer');
      expect(updateCall?.[0].data.reviewRequired).toBe(true);
      expect(updateCall?.[0].data.lastEditedAfterPublishAt).toBeInstanceOf(
        Date,
      );

      const logCall = adminLogCreate.mock.lastCall as
        | [{ data: { action: string; adminId: string; entityId: string } }]
        | undefined;
      expect(logCall?.[0].data.action).toBe('edit_tool_published');
      expect(logCall?.[0].data.adminId).toBe('admin-1');
      expect(logCall?.[0].data.entityId).toBe('tool-1');
      expect(searchSyncService.syncToolStrict).toHaveBeenCalled();
    });

    it('does not set reviewRequired or write AdminLog when editing draft tool', async () => {
      toolFindUnique.mockResolvedValueOnce(completeDraftTool);
      toolUpdate.mockResolvedValueOnce({
        ...completeDraftTool,
        name: 'Updated Draft Writer',
      });

      const result = await service.updateAdminTool('tool-1', {
        name: 'Updated Draft Writer',
      });

      expect(result.name).toBe('Updated Draft Writer');
      expect(result.reviewRequired).toBe(false);
      expect(result.lastEditedAfterPublishAt).toBeNull();
      const updateCall = toolUpdate.mock.lastCall as
        | [
            {
              where: { id: string };
              data: {
                name: string;
                reviewRequired: boolean;
                lastEditedAfterPublishAt: null;
              };
            },
          ]
        | undefined;
      expect(updateCall?.[0].where.id).toBe('tool-1');
      expect(updateCall?.[0].data.name).toBe('Updated Draft Writer');
      expect(updateCall?.[0].data.reviewRequired).toBe(false);
      expect(updateCall?.[0].data.lastEditedAfterPublishAt).toBeNull();
      expect(adminLogCreate).not.toHaveBeenCalled();
    });
  });

  describe('markReviewedAdminTool', () => {
    it('successfully resets reviewRequired, updates lastReviewedAt, and writes AdminLog', async () => {
      const editedPublishedTool = {
        ...publishedTool,
        reviewRequired: true,
        lastEditedAfterPublishAt: new Date(),
      };
      toolFindUnique.mockResolvedValueOnce(editedPublishedTool);
      adminLogCreate.mockResolvedValueOnce({ id: 'log-review-1' });

      const result = await service.markReviewedAdminTool(
        'tool-1',
        { confirm: true, reviewNotes: 'QC passed and pricing verified.' },
        currentAdmin,
      );

      expect(result.toolId).toBe('tool-1');
      expect(result.status).toBe('published');
      expect(result.reviewRequired).toBe(false);
      expect(result.lastReviewedAt).toBeDefined();

      const updateCall = toolUpdate.mock.lastCall as
        | [
            {
              where: { id: string };
              data: { reviewRequired: boolean; lastReviewedAt: Date };
            },
          ]
        | undefined;
      expect(updateCall?.[0].where.id).toBe('tool-1');
      expect(updateCall?.[0].data.reviewRequired).toBe(false);
      expect(updateCall?.[0].data.lastReviewedAt).toBeInstanceOf(Date);

      const logCall = adminLogCreate.mock.lastCall as
        | [{ data: { action: string; adminId: string; entityId: string } }]
        | undefined;
      expect(logCall?.[0].data.action).toBe('review_tool_edit');
      expect(logCall?.[0].data.adminId).toBe('admin-1');
      expect(logCall?.[0].data.entityId).toBe('tool-1');
    });

    it('throws ConflictException when tool is not published', async () => {
      toolFindUnique.mockResolvedValueOnce(completeDraftTool);

      await expect(
        service.markReviewedAdminTool(
          'tool-1',
          { confirm: true, reviewNotes: 'notes' },
          currentAdmin,
        ),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(toolUpdate).not.toHaveBeenCalled();
      expect(adminLogCreate).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when confirm is false', async () => {
      toolFindUnique.mockResolvedValueOnce(publishedTool);

      await expect(
        service.markReviewedAdminTool(
          'tool-1',
          { confirm: false, reviewNotes: 'notes' },
          currentAdmin,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws BadRequestException when reviewNotes is empty', async () => {
      toolFindUnique.mockResolvedValueOnce(publishedTool);

      await expect(
        service.markReviewedAdminTool(
          'tool-1',
          { confirm: true, reviewNotes: '' },
          currentAdmin,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});
