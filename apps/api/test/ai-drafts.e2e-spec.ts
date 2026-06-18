import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { PrismaService } from '../src/database/prisma.service';
import { TypesenseService } from '../src/typesense/typesense.service';
import { AppModule } from './../src/app.module';

type WrappedBody<T> = {
  success: true;
  data: T;
};

const adminRecord = {
  id: 'admin-1',
  email: 'superadmin@runtoai.cn',
  name: 'RunToAI Super Admin',
  password: '$2b$10$sKgM9qHK/S/6G24kjkIFreBI1UKH34y7QEBUa.hOrsoHAnjEi44aW',
  role: 'super_admin',
  createdAt: new Date('2026-06-16T00:00:00.000Z'),
  updatedAt: new Date('2026-06-17T00:00:00.000Z'),
};

const mockDraft = {
  id: 'draft-1',
  sourceType: 'phase_8b_poc',
  sourceName: 'Claude',
  sourceUrl: 'https://claude.ai',
  aiProvider: 'openai-compatible',
  aiModel: 'deepseek-v4-flash',
  promptVersion: 'phase-8b-live-run-round-3',
  aiConfidenceScore: 70,
  aiManualEditLevel: 'medium',
  humanManualEditLevel: null,
  draftReadiness: 'needs_medium_edit',
  status: 'pending_review',
  aiResult: { name: 'Claude' },
  fieldReviews: [{ field: 'pricingType', decision: 'verify_required' }],
  riskFlags: ['low_info'],
  uncertainFields: ['pricingType'],
  lowInfoMode: true,
  lowInfoReasons: ['phase_8b_round_3_low_info_mode'],
  reviewNotes: null,
  reviewedById: null,
  reviewedAt: null,
  createdAt: new Date('2026-06-18T00:00:00.000Z'),
  updatedAt: new Date('2026-06-18T00:00:00.000Z'),
};

const adminFindUniqueMock = jest.fn().mockResolvedValue(adminRecord);
const aiDraftFindManyMock = jest.fn().mockResolvedValue([mockDraft]);
const aiDraftCountMock = jest.fn().mockResolvedValue(1);
const aiDraftFindUniqueMock = jest.fn().mockResolvedValue(mockDraft);
const aiDraftUpdateMock = jest.fn().mockResolvedValue({
  ...mockDraft,
  status: 'in_review',
  reviewedById: 'admin-1',
});
const adminLogCreateMock = jest.fn().mockResolvedValue({});
const categoryFindUniqueMock = jest
  .fn()
  .mockResolvedValue({ id: 'cat-1', name: 'Coding' });
const tagFindManyMock = jest
  .fn()
  .mockResolvedValue([{ id: 'tag-1', name: 'AI' }]);
const toolFindUniqueMock = jest.fn().mockResolvedValue(null);
const toolCreateMock = jest
  .fn()
  .mockResolvedValue({ id: 'tool-1', name: 'Cursor', slug: 'cursor' });

describe('Admin AI Draft review workflow (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    $transaction: jest.fn(
      <T>(callback: (tx: typeof prismaMock) => Promise<T>) =>
        callback(prismaMock),
    ),
    admin: {
      findUnique: adminFindUniqueMock,
    },
    aiExtractionDraft: {
      findMany: aiDraftFindManyMock,
      count: aiDraftCountMock,
      findUnique: aiDraftFindUniqueMock,
      update: aiDraftUpdateMock,
    },
    adminLog: {
      create: adminLogCreateMock,
    },
    category: {
      findUnique: categoryFindUniqueMock,
    },
    tag: {
      findMany: tagFindManyMock,
    },
    tool: {
      findUnique: toolFindUniqueMock,
      create: toolCreateMock,
    },
  };

  const typesenseMock = {
    health: jest.fn().mockResolvedValue({ ok: true }),
    retrieveCollection: jest
      .fn()
      .mockResolvedValue({ name: 'tools', num_documents: 1 }),
    deleteCollection: jest.fn().mockResolvedValue(undefined),
    createCollection: jest.fn().mockResolvedValue(undefined),
    importDocuments: jest.fn().mockResolvedValue(undefined),
    upsertDocument: jest.fn().mockResolvedValue(undefined),
    deleteDocument: jest.fn().mockResolvedValue(undefined),
    searchDocuments: jest
      .fn()
      .mockResolvedValue({ found: 0, page: 1, hits: [] }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(TypesenseService)
      .useValue(typesenseMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new ResponseInterceptor());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  async function loginAdmin() {
    const response = await request(app.getHttpServer())
      .post('/api/admin/auth/login')
      .send({
        email: 'superadmin@runtoai.cn',
        password: 'change_me_super_admin_password',
      })
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ token: string }>;
    return body.data.token;
  }

  it('returns 401 for unauthorized AI draft admin routes', async () => {
    await request(app.getHttpServer()).get('/api/admin/ai-drafts').expect(401);
    await request(app.getHttpServer())
      .get('/api/admin/ai-drafts/draft-1')
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/admin/ai-drafts/draft-1/start-review')
      .expect(401);
  });

  it('lists AI drafts with pagination fields', async () => {
    const token = await loginAdmin();

    const response = await request(app.getHttpServer())
      .get('/api/admin/ai-drafts?q=claude&status=pending_review&page=1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const body = response.body as unknown as WrappedBody<{
      items: Array<{ sourceName: string; status: string }>;
      total: number;
    }>;
    expect(body.data.items[0]).toMatchObject({
      sourceName: 'Claude',
      status: 'pending_review',
    });
    expect(body.data.total).toBe(1);
    expect(aiDraftFindManyMock).toHaveBeenCalled();
  });

  it('starts review for a pending draft', async () => {
    const token = await loginAdmin();

    const response = await request(app.getHttpServer())
      .post('/api/admin/ai-drafts/draft-1/start-review')
      .set('Authorization', `Bearer ${token}`)
      .send({ reviewNotes: 'Start review' })
      .expect(201);

    const body = response.body as unknown as WrappedBody<{ status: string }>;
    expect(body.data.status).toBe('in_review');
    expect(adminLogCreateMock).toHaveBeenCalled();
  });

  it('returns 400 for rejected to in_review transition', async () => {
    const token = await loginAdmin();
    aiDraftFindUniqueMock.mockResolvedValueOnce({
      ...mockDraft,
      status: 'rejected',
    });

    await request(app.getHttpServer())
      .post('/api/admin/ai-drafts/draft-1/start-review')
      .set('Authorization', `Bearer ${token}`)
      .send({ reviewNotes: 'Invalid reopen' })
      .expect(400);
  });

  it('returns 401 for unauthorized approve-as-tool-draft route', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/ai-drafts/draft-1/approve-as-tool-draft')
      .expect(401);
  });

  it('approves a draft and converts it into a tool draft', async () => {
    const token = await loginAdmin();
    const draftWithResult = {
      ...mockDraft,
      aiResult: {
        name: 'Cursor',
        slug: 'cursor',
        website: 'https://cursor.com',
        shortDescription: 'AI code editor',
        whatIs: 'An AI code editor',
        features: ['autocompletion'],
        useCases: ['coding'],
        faqs: [],
      },
    };

    aiDraftFindUniqueMock.mockResolvedValueOnce(draftWithResult);

    const response = await request(app.getHttpServer())
      .post('/api/admin/ai-drafts/draft-1/approve-as-tool-draft')
      .set('Authorization', `Bearer ${token}`)
      .send({
        categoryId: 'cat-1',
        tagIds: ['tag-1'],
        confirmedPricingType: 'freemium',
        confirmedFaqIds: [],
      })
      .expect(201);

    const body = response.body as unknown as WrappedBody<{
      toolId: string;
      name: string;
      slug: string;
    }>;

    expect(body.data).toEqual({
      toolId: 'tool-1',
      name: 'Cursor',
      slug: 'cursor',
    });
  });
});
