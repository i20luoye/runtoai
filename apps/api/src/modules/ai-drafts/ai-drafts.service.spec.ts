import { BadRequestException, NotFoundException } from '@nestjs/common';

import { AiDraftsService } from './ai-drafts.service';

const baseDraft = {
  id: 'draft-1',
  sourceType: 'phase_8b_poc',
  sourceName: 'Claude',
  sourceUrl: 'https://claude.ai',
  aiProvider: 'openai-compatible',
  aiModel: 'deepseek-v4-flash',
  promptVersion: 'phase-8b-round-3',
  aiConfidenceScore: 70,
  aiManualEditLevel: 'medium',
  humanManualEditLevel: null,
  draftReadiness: null,
  status: 'pending_review',
  aiResult: { name: 'Claude' },
  fieldReviews: null,
  riskFlags: ['low_info'],
  uncertainFields: ['pricingType'],
  lowInfoMode: true,
  lowInfoReasons: ['metadata_only'],
  reviewNotes: null,
  reviewedById: null,
  reviewedAt: null,
  createdAt: new Date('2026-06-18T00:00:00.000Z'),
  updatedAt: new Date('2026-06-18T00:00:00.000Z'),
};

describe('AiDraftsService', () => {
  const findUnique = jest.fn<Promise<typeof baseDraft | null>, [unknown]>();
  const findMany = jest.fn<Promise<(typeof baseDraft)[]>, [unknown]>();
  const count = jest.fn<Promise<number>, [unknown]>();
  const update = jest.fn<Promise<typeof baseDraft>, [unknown]>();
  const adminLogCreate = jest.fn<Promise<Record<string, unknown>>, [unknown]>();

  const prisma = {
    aiExtractionDraft: {
      findUnique,
      findMany,
      count,
      update,
    },
    adminLog: {
      create: adminLogCreate,
    },
  };

  let service: AiDraftsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AiDraftsService(prisma as never);
  });

  it('lists drafts with pagination and keyword search fields', async () => {
    findMany.mockResolvedValueOnce([baseDraft]);
    count.mockResolvedValueOnce(1);

    const result = await service.findAdminDrafts({
      q: 'claude',
      status: 'pending_review',
      page: '1',
      pageSize: '10',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      sourceName: 'Claude',
      status: 'pending_review',
      aiConfidenceScore: 70,
    });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
    );
  });

  it('transitions pending_review to in_review and writes an admin log', async () => {
    findUnique.mockResolvedValueOnce(baseDraft);
    update.mockResolvedValueOnce({
      ...baseDraft,
      status: 'in_review',
      reviewedById: 'admin-1',
    });

    const result = await service.transitionDraft('draft-1', 'in_review', {
      adminId: 'admin-1',
      reviewNotes: 'Start review',
    });

    expect(result.status).toBe('in_review');
    const updateArg = update.mock.calls[0][0] as {
      where: { id: string };
      data: Record<string, unknown>;
    };
    expect(updateArg.where).toEqual({ id: 'draft-1' });
    expect(updateArg.data).toMatchObject({
      status: 'in_review',
      reviewedById: 'admin-1',
      reviewNotes: 'Start review',
    });

    const logArg = adminLogCreate.mock.calls[0][0] as {
      data: Record<string, unknown>;
    };
    expect(logArg.data).toMatchObject({
      action: 'ai_draft.status_transition',
      entityType: 'ai_extraction_draft',
      entityId: 'draft-1',
    });
  });

  it('transitions in_review to needs_rewrite', async () => {
    findUnique.mockResolvedValueOnce({ ...baseDraft, status: 'in_review' });
    update.mockResolvedValueOnce({ ...baseDraft, status: 'needs_rewrite' });

    const result = await service.transitionDraft('draft-1', 'needs_rewrite', {
      adminId: 'admin-1',
    });

    expect(result.status).toBe('needs_rewrite');
  });

  it('transitions in_review to rejected and stamps reviewedAt', async () => {
    findUnique.mockResolvedValueOnce({ ...baseDraft, status: 'in_review' });
    update.mockResolvedValueOnce({ ...baseDraft, status: 'rejected' });

    await service.transitionDraft('draft-1', 'rejected', {
      adminId: 'admin-1',
      reviewNotes: 'Not enough evidence',
    });

    const updateArg = update.mock.calls[0][0] as {
      data: Record<string, unknown>;
    };
    expect(updateArg.data.status).toBe('rejected');
    expect(updateArg.data.reviewedAt).toBeInstanceOf(Date);
  });

  it('rejects invalid rejected to in_review transition', async () => {
    findUnique.mockResolvedValueOnce({ ...baseDraft, status: 'rejected' });

    await expect(
      service.transitionDraft('draft-1', 'in_review', { adminId: 'admin-1' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects invalid duplicate to in_review transition', async () => {
    findUnique.mockResolvedValueOnce({ ...baseDraft, status: 'duplicate' });

    await expect(
      service.transitionDraft('draft-1', 'in_review', { adminId: 'admin-1' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws not found for missing draft', async () => {
    findUnique.mockResolvedValueOnce(null);

    await expect(service.findAdminDraftById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
