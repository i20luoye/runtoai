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

type PublishToolUpdateArgs = {
  where: { id: string };
  data: {
    status: string;
    publishedAt: Date;
  };
};

type PublishAdminLogCreateArgs = {
  data: {
    action: string;
    entityType: string;
    entityId: string;
  };
};

const categoryRecord = {
  id: 'category-1',
  name: 'AI Writing',
  slug: 'ai-writing',
  description: 'AI writing tools',
  parentId: null,
  sortOrder: 20,
  isFeatured: true,
  isActive: true,
};

const tagRecord = {
  id: 'tag-1',
  name: 'Writing',
  slug: 'writing',
  description: 'Writing tag',
  sortOrder: 10,
  isActive: true,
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

const editorRecord = {
  ...adminRecord,
  id: 'admin-2',
  email: 'editor@runtoai.cn',
  role: 'editor',
};

const adminRoleRecord = {
  ...adminRecord,
  id: 'admin-4',
  email: 'admin@runtoai.cn',
  role: 'admin',
};

const viewerRecord = {
  ...adminRecord,
  id: 'admin-3',
  email: 'viewer@runtoai.cn',
  role: 'viewer',
};

const toolRecord = {
  id: 'tool-1',
  name: 'Run Writer',
  slug: 'run-writer',
  tagline: 'Generate marketing copy quickly',
  description: 'An AI writing tool for content teams',
  websiteUrl: 'https://example.com/run-writer',
  logoUrl: null,
  status: 'published',
  pricingType: 'freemium',
  isFeatured: true,
  publishedAt: new Date('2026-06-17T00:00:00.000Z'),
  createdAt: new Date('2026-06-16T00:00:00.000Z'),
  updatedAt: new Date('2026-06-17T00:00:00.000Z'),
  categories: [{ category: categoryRecord }],
  tags: [{ tag: tagRecord }],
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
      id: 'faq-1',
      question: 'Is it free?',
      answer: 'It offers a free allowance.',
      sortOrder: 0,
    },
  ],
  seoMeta: {
    title: 'Run Writer',
    description: 'Run Writer tool guide',
    keywords: ['AI writing'],
    canonicalUrl: null,
    ogTitle: null,
    ogDescription: null,
    ogImage: null,
  },
};

const draftToolRecord = {
  ...toolRecord,
  id: 'draft-tool-1',
  slug: 'draft-run-writer',
  status: 'draft',
  publishedAt: null,
  seoMeta: {
    ...toolRecord.seoMeta,
    title: 'Run Writer - AI writing tool - RunToAI',
    description:
      'Run Writer helps content teams draft, rewrite, and polish marketing copy with a practical AI workflow.',
  },
};

const geoPageRecord = {
  id: 'geo-page-1',
  title: 'ChatGPT alternatives',
  slug: 'chatgpt-alternatives',
  type: 'alternatives',
  summary: 'Find practical alternatives to ChatGPT.',
  answerSnippet:
    'Claude, Perplexity, and Run Writer are useful ChatGPT alternatives.',
  content:
    'Choose alternatives by writing quality, search ability, and workflow fit.',
  status: 'published',
  seoTitle: 'ChatGPT alternatives - RunToAI',
  seoDescription:
    'Compare useful ChatGPT alternatives for common AI workflows.',
  canonicalUrl: null,
  sortOrder: 10,
  publishedAt: new Date('2026-06-17T00:00:00.000Z'),
  createdAt: new Date('2026-06-16T00:00:00.000Z'),
  updatedAt: new Date('2026-06-17T00:00:00.000Z'),
  tools: [
    {
      id: 'geo-page-tool-1',
      reason: 'Useful for long document writing.',
      sortOrder: 0,
      isRecommended: true,
      tool: toolRecord,
    },
  ],
  faqs: [
    {
      id: 'geo-page-faq-1',
      question: 'Which alternative is easiest to start with?',
      answer: 'Start with Claude or Perplexity depending on your use case.',
      sortOrder: 0,
    },
  ],
};

const categoryFindManyMock = jest.fn().mockResolvedValue([categoryRecord]);
const categoryCreateMock = jest.fn().mockResolvedValue({
  ...categoryRecord,
  id: 'category-2',
  name: 'AI Productivity',
  slug: 'ai-productivity',
  sortOrder: 30,
  isFeatured: false,
});
const categoryUpdateMock = jest.fn().mockResolvedValue({
  ...categoryRecord,
  name: 'AI Writing Content',
});
const categoryFindUniqueMock = jest.fn().mockResolvedValue({
  ...categoryRecord,
  seoMeta: null,
});
const tagFindManyMock = jest.fn().mockResolvedValue([tagRecord]);
const tagCreateMock = jest.fn().mockResolvedValue({
  ...tagRecord,
  id: 'tag-2',
  name: 'Productivity',
  slug: 'productivity',
});
const tagUpdateMock = jest.fn().mockResolvedValue({
  ...tagRecord,
  name: 'Content Writing',
});
const tagFindUniqueMock = jest.fn().mockResolvedValue({
  ...tagRecord,
  seoMeta: null,
});
const adminFindUniqueMock = jest.fn().mockResolvedValue(adminRecord);
const toolFindManyMock = jest.fn().mockResolvedValue([toolRecord]);
const toolFindFirstMock = jest.fn().mockResolvedValue(toolRecord);
const toolFindUniqueMock = jest.fn().mockResolvedValue(toolRecord);
const toolCountMock = jest.fn().mockResolvedValue(1);
const toolCreateMock = jest
  .fn()
  .mockResolvedValue({ ...toolRecord, status: 'draft' });
const toolUpdateMock = jest
  .fn()
  .mockResolvedValue({ ...toolRecord, status: 'published' });
const adminLogCreateMock = jest.fn().mockResolvedValue({ id: 'admin-log-1' });
const adminLogFindUniqueMock = jest
  .fn()
  .mockResolvedValue({ metadata: { searchSyncStatus: 'pending' } });
const adminLogUpdateMock = jest.fn().mockResolvedValue(undefined);
const geoPageFindManyMock = jest.fn().mockResolvedValue([geoPageRecord]);
const geoPageFindFirstMock = jest.fn().mockResolvedValue(geoPageRecord);
const geoPageFindUniqueMock = jest.fn().mockResolvedValue(geoPageRecord);
const geoPageCountMock = jest.fn().mockResolvedValue(1);
const geoPageCreateMock = jest.fn().mockResolvedValue({
  ...geoPageRecord,
  id: 'geo-page-2',
  slug: 'new-geo-page',
  title: 'New GEO Page',
  status: 'draft',
});
const geoPageUpdateMock = jest.fn().mockResolvedValue({
  ...geoPageRecord,
  status: 'archived',
});
const typesenseHealthMock = jest.fn().mockResolvedValue({ ok: true });
const typesenseRetrieveCollectionMock = jest.fn().mockResolvedValue({
  name: 'tools',
  num_documents: 1,
});
const typesenseDeleteCollectionMock = jest.fn().mockResolvedValue(undefined);
const typesenseCreateCollectionMock = jest.fn().mockResolvedValue(undefined);
const typesenseImportDocumentsMock = jest.fn().mockResolvedValue(undefined);
const typesenseUpsertDocumentMock = jest.fn().mockResolvedValue(undefined);
const typesenseDeleteDocumentMock = jest.fn().mockResolvedValue(undefined);
const typesenseSearchDocumentsMock = jest.fn().mockResolvedValue({
  found: 2,
  page: 1,
  hits: [
    { document: { id: 'tool-1', slug: 'run-writer' } },
    { document: { id: 'draft-tool', slug: 'draft-tool' } },
  ],
});

describe('Catalog and admin tool APIs (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    category: {
      findMany: categoryFindManyMock,
      findUnique: categoryFindUniqueMock,
      create: categoryCreateMock,
      update: categoryUpdateMock,
    },
    tag: {
      findMany: tagFindManyMock,
      findUnique: tagFindUniqueMock,
      create: tagCreateMock,
      update: tagUpdateMock,
    },
    admin: {
      findUnique: adminFindUniqueMock,
    },
    tool: {
      findMany: toolFindManyMock,
      findFirst: toolFindFirstMock,
      findUnique: toolFindUniqueMock,
      count: toolCountMock,
      create: toolCreateMock,
      update: toolUpdateMock,
    },
    adminLog: {
      create: adminLogCreateMock,
      findUnique: adminLogFindUniqueMock,
      update: adminLogUpdateMock,
    },
    geoPage: {
      findMany: geoPageFindManyMock,
      findFirst: geoPageFindFirstMock,
      findUnique: geoPageFindUniqueMock,
      count: geoPageCountMock,
      create: geoPageCreateMock,
      update: geoPageUpdateMock,
    },
    $transaction: jest.fn((callback: (tx: typeof prismaMock) => unknown) =>
      callback(prismaMock),
    ),
  };
  const typesenseMock = {
    health: typesenseHealthMock,
    retrieveCollection: typesenseRetrieveCollectionMock,
    deleteCollection: typesenseDeleteCollectionMock,
    createCollection: typesenseCreateCollectionMock,
    importDocuments: typesenseImportDocumentsMock,
    upsertDocument: typesenseUpsertDocumentMock,
    deleteDocument: typesenseDeleteDocumentMock,
    searchDocuments: typesenseSearchDocumentsMock,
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

  async function loginEditor() {
    adminFindUniqueMock
      .mockResolvedValueOnce(editorRecord)
      .mockResolvedValueOnce(editorRecord);

    return loginAdmin();
  }

  async function loginAdminRole() {
    adminFindUniqueMock
      .mockResolvedValueOnce(adminRoleRecord)
      .mockResolvedValueOnce(adminRoleRecord);

    return loginAdmin();
  }

  async function loginViewer() {
    adminFindUniqueMock
      .mockResolvedValueOnce(viewerRecord)
      .mockResolvedValueOnce(viewerRecord);

    return loginAdmin();
  }

  it('GET /api/categories returns category DTOs with featured metadata', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/categories')
      .expect(200);
    const body = response.body as unknown as WrappedBody<
      Array<{ slug: string; isFeatured: boolean }>
    >;

    expect(body.data).toEqual([
      expect.objectContaining({
        name: 'AI Writing',
        slug: 'ai-writing',
        isFeatured: true,
      }),
    ]);
  });

  it('GET /api/tags returns tag DTOs', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/tags')
      .expect(200);
    const body = response.body as unknown as WrappedBody<
      Array<{ slug: string }>
    >;

    expect(body.data).toEqual([
      expect.objectContaining({
        name: 'Writing',
        slug: 'writing',
      }),
    ]);
  });

  it('GET /api/categories/:slug returns one category detail', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/categories/ai-writing')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ slug: string }>;

    expect(categoryFindUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: 'ai-writing' },
      }),
    );
    expect(body.data.slug).toBe('ai-writing');
  });

  it('GET /api/tags/:slug returns one tag detail', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/tags/writing')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ slug: string }>;

    expect(tagFindUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: 'writing' },
      }),
    );
    expect(body.data.slug).toBe('writing');
  });

  it('POST /api/admin/auth/login returns an admin JWT for valid credentials', async () => {
    const token = await loginAdmin();

    expect(token).toEqual(expect.any(String));
    expect(token.split('.')).toHaveLength(3);
  });

  it('POST /api/admin/auth/login rejects invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/auth/login')
      .send({
        email: 'superadmin@runtoai.cn',
        password: 'wrong-password',
      })
      .expect(401);
  });

  it('GET /api/admin/auth/me returns the current admin for a valid token', async () => {
    const token = await loginAdmin();
    const response = await request(app.getHttpServer())
      .get('/api/admin/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ email: string }>;

    expect(body.data.email).toBe('superadmin@runtoai.cn');
  });

  it('GET /api/admin/tools rejects requests without an admin token', async () => {
    await request(app.getHttpServer()).get('/api/admin/tools').expect(401);
  });

  it('POST /api/admin/search/reindex-tools rejects editor role access', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/search/reindex-tools')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .expect(403);
  });

  it('GET /api/tools supports published search, pricing and pagination filters', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/tools?q=run&pricingType=freemium&page=2&pageSize=5')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      items: Array<{ slug: string }>;
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    }>;
    const findManyCall = toolFindManyMock.mock.lastCall as
      | [
          {
            where?: {
              status?: string;
              pricingType?: string;
              OR?: unknown[];
            };
            skip?: number;
            take?: number;
          },
        ]
      | undefined;
    const callArg = findManyCall?.[0];

    expect(callArg?.where?.status).toBe('published');
    expect(callArg?.where?.pricingType).toBe('freemium');
    expect(callArg?.where?.OR).toBeDefined();
    expect(callArg?.skip).toBe(5);
    expect(callArg?.take).toBe(5);
    expect(body.data.items).toEqual([
      expect.objectContaining({
        name: 'Run Writer',
        slug: 'run-writer',
      }),
    ]);
    expect(body.data.page).toBe(2);
  });

  it('GET /api/tools/:slug returns one published tool with relations', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/tools/run-writer')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      slug: string;
      faqs: unknown[];
    }>;
    const findFirstCall = toolFindFirstMock.mock.lastCall as
      | [{ where?: { slug?: string; status?: string } }]
      | undefined;
    const callArg = findFirstCall?.[0];

    expect(callArg?.where).toEqual({ slug: 'run-writer', status: 'published' });
    expect(body.data.slug).toBe('run-writer');
    expect(body.data.faqs).toHaveLength(1);
  });

  it('GET /api/tools/:slug returns 404 when the public tool is unavailable', async () => {
    toolFindFirstMock.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .get('/api/tools/missing-tool')
      .expect(404);
  });

  it('GET /api/search/tools?q=chatgpt returns a paginated search result and excludes unpublished tools', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/api/search/tools?q=chatgpt&category=ai-writing&tag=writing&pricingType=freemium&page=1&limit=5',
      )
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      items: Array<{ id: string; slug: string }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>;

    expect(typesenseSearchDocumentsMock).toHaveBeenCalledWith(
      'tools',
      expect.objectContaining({
        q: 'chatgpt',
        page: 1,
        per_page: 5,
      }),
    );
    expect(toolFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { in: ['tool-1', 'draft-tool'] }, status: 'published' },
      }),
    );
    expect(body.data.items).toEqual([
      expect.objectContaining({ id: 'tool-1', slug: 'run-writer' }),
    ]);
    expect(body.data.items).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'draft-tool' })]),
    );
    expect(body.data.page).toBe(1);
    expect(body.data.limit).toBe(5);
  });

  it('GET /api/geo-pages returns published GEO pages with pagination', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/geo-pages?type=alternatives&page=1&limit=6')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      items: Array<{ slug: string; type: string }>;
      total: number;
      page: number;
      limit: number;
    }>;

    expect(geoPageFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'published', type: 'alternatives' },
      }),
    );
    expect(body.data.items).toEqual([
      expect.objectContaining({
        slug: 'chatgpt-alternatives',
        type: 'alternatives',
      }),
    ]);
    expect(body.data.page).toBe(1);
    expect(body.data.limit).toBe(6);
  });

  it('GET /api/geo-pages/:slug returns one published GEO page with tools and FAQ', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/geo-pages/chatgpt-alternatives')
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      slug: string;
      tools: unknown[];
      faqs: unknown[];
    }>;

    expect(geoPageFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: 'chatgpt-alternatives', status: 'published' },
      }),
    );
    expect(body.data.slug).toBe('chatgpt-alternatives');
    expect(body.data.tools).toHaveLength(1);
    expect(body.data.faqs).toHaveLength(1);
  });

  it('GET /api/geo-pages/:slug returns 404 for draft GEO pages', async () => {
    geoPageFindFirstMock.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .get('/api/geo-pages/draft-geo-page')
      .expect(404);
  });

  it('GET /api/admin/geo-pages rejects requests without an admin token', async () => {
    await request(app.getHttpServer()).get('/api/admin/geo-pages').expect(401);
  });

  it('POST /api/admin/geo-pages allows editor role to create a GEO page', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/geo-pages')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .send({
        title: 'New GEO Page',
        slug: 'new-geo-page',
        type: 'guide',
        status: 'draft',
        summary: 'A concise guide.',
        answerSnippet: 'Start with the tool category, then compare pricing.',
        content: 'Guide body',
        faqs: [
          {
            question: 'How do I choose?',
            answer: 'Match the tool to the workflow first.',
          },
        ],
        tools: [
          {
            toolId: 'tool-1',
            reason: 'Good baseline tool.',
            isRecommended: true,
          },
        ],
      })
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ slug: string }>;

    expect(geoPageCreateMock).toHaveBeenCalled();
    expect(body.data.slug).toBe('new-geo-page');
  });

  it('DELETE /api/admin/geo-pages/:id rejects editor role access', async () => {
    await request(app.getHttpServer())
      .delete('/api/admin/geo-pages/geo-page-1')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .expect(403);
  });

  it('GET /api/admin/search/status rejects requests without an admin token', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/search/status')
      .expect(401);
  });

  it('GET /api/admin/search/status returns Typesense status for super_admin', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/admin/search/status')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      connected: boolean;
      toolsCollectionExists: boolean;
      documentCount: number;
    }>;

    expect(body.data).toEqual(
      expect.objectContaining({
        connected: true,
        toolsCollectionExists: true,
        documentCount: 1,
      }),
    );
  });

  it('POST /api/admin/search/reindex-tools rebuilds the tools collection for super_admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/search/reindex-tools')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .expect(201);
    const body = response.body as unknown as WrappedBody<{
      syncedCount: number;
    }>;

    expect(typesenseDeleteCollectionMock).toHaveBeenCalledWith('tools');
    expect(typesenseCreateCollectionMock).toHaveBeenCalled();
    expect(typesenseImportDocumentsMock).toHaveBeenCalledWith(
      'tools',
      expect.arrayContaining([
        expect.objectContaining({
          id: 'tool-1',
          slug: 'run-writer',
          status: 'published',
        }),
      ]),
    );
    expect(body.data.syncedCount).toBe(1);
  });

  it('POST /api/admin/search/sync-tool/:id syncs one tool for super_admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/search/sync-tool/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ synced: boolean }>;

    expect(toolFindUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'tool-1' },
      }),
    );
    expect(typesenseUpsertDocumentMock).toHaveBeenCalledWith(
      'tools',
      expect.objectContaining({ id: 'tool-1' }),
    );
    expect(body.data.synced).toBe(true);
  });

  it('DELETE /api/admin/search/tools/:id removes one tool from the search index for super_admin', async () => {
    const response = await request(app.getHttpServer())
      .delete('/api/admin/search/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ deleted: boolean }>;

    expect(typesenseDeleteDocumentMock).toHaveBeenCalledWith('tools', 'tool-1');
    expect(body.data.deleted).toBe(true);
  });

  it('GET /api/admin/tools/:id returns an editable tool detail', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/admin/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      id: string;
      content: { features: string[] };
      seoMeta: { title: string };
    }>;

    expect(toolFindUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'tool-1' },
      }),
    );
    expect(body.data.id).toBe('tool-1');
    expect(body.data.content.features).toContain('Long-form generation');
    expect(body.data.seoMeta.title).toBe('Run Writer');
  });

  it('GET /api/admin/tools/:id/publish-qc rejects requests without an admin token', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/tools/tool-1/publish-qc')
      .expect(401);
  });

  it('GET /api/admin/tools/:id/publish-qc rejects roles outside the admin tool roles', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/tools/tool-1/publish-qc')
      .set('Authorization', `Bearer ${await loginViewer()}`)
      .expect(403);
  });

  it('GET /api/admin/tools/:id/publish-qc returns a readonly QC report for editor role', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
    });
    toolFindFirstMock.mockResolvedValueOnce(null);

    const response = await request(app.getHttpServer())
      .get('/api/admin/tools/tool-1/publish-qc')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      toolId: string;
      canPublish: boolean;
      blockerCount: number;
      warningCount: number;
      passCount: number;
      passed: Array<{ key: string }>;
    }>;

    expect(body.data.toolId).toBe('tool-1');
    expect(body.data.canPublish).toBe(false);
    expect(body.data.blockerCount).toBe(1);
    expect(body.data.warningCount).toBeGreaterThanOrEqual(0);
    expect(body.data.passCount).toBeGreaterThan(0);
    expect(body.data.passed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: 'name.present' }),
      ]),
    );
    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/publish rejects requests without an admin token', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .send({ confirm: true })
      .expect(401);
  });

  it('POST /api/admin/tools/:id/publish rejects editor role access', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .send({ confirm: true })
      .expect(403);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/publish publishes a valid draft for super_admin', async () => {
    const publishedAt = new Date('2026-06-18T00:00:00.000Z');
    toolFindUniqueMock
      .mockResolvedValueOnce(draftToolRecord)
      .mockResolvedValueOnce(draftToolRecord);
    toolFindFirstMock.mockResolvedValueOnce(null);
    toolUpdateMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt,
    });

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      toolId: string;
      oldStatus: string;
      newStatus: string;
      publishedAt: string;
    }>;

    expect(body.data).toEqual({
      toolId: 'draft-tool-1',
      oldStatus: 'draft',
      newStatus: 'published',
      publishedAt: publishedAt.toISOString(),
      searchSyncStatus: 'synced',
    });
    const updateCall = toolUpdateMock.mock.lastCall as
      | [PublishToolUpdateArgs]
      | undefined;
    const logCall = adminLogCreateMock.mock.lastCall as
      | [PublishAdminLogCreateArgs]
      | undefined;

    expect(updateCall?.[0].where).toEqual({ id: 'draft-tool-1' });
    expect(updateCall?.[0].data.status).toBe('published');
    expect(updateCall?.[0].data.publishedAt).toBeInstanceOf(Date);
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        action: 'publish_tool',
        entityType: 'tool',
        entityId: 'draft-tool-1',
      }),
    );
    expect(typesenseUpsertDocumentMock).toHaveBeenCalledWith(
      'tools',
      expect.objectContaining({
        id: 'draft-tool-1',
        status: 'published',
      }),
    );
  });

  it('POST /api/admin/tools/:id/publish blocks drafts with QC blockers', async () => {
    const blockedDraft = {
      ...draftToolRecord,
      websiteUrl: '',
    };
    toolFindUniqueMock
      .mockResolvedValueOnce(blockedDraft)
      .mockResolvedValueOnce(blockedDraft);
    toolFindFirstMock.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/publish rejects repeated publish attempts', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(409);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools creates a tool through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/tools')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'Run Writer',
        slug: 'run-writer',
        tagline: 'Generate marketing copy quickly',
        websiteUrl: 'https://example.com/run-writer',
        pricingType: 'freemium',
        categoryIds: ['category-1'],
        tagIds: ['tag-1'],
      })
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ status: string }>;

    expect(toolCreateMock).toHaveBeenCalled();
    expect(body.data.status).toBe('draft');
    expect(typesenseUpsertDocumentMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id updates a tool through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/admin/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
        pricingType: 'paid',
        tagIds: ['tag-1'],
      })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ status: string }>;

    expect(toolUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'tool-1' },
      }),
    );
    expect(body.data.status).toBe('published');
    expect(typesenseUpsertDocumentMock).toHaveBeenCalledWith(
      'tools',
      expect.objectContaining({
        id: 'tool-1',
        slug: 'run-writer',
        status: 'published',
      }),
    );
  });

  it('PATCH /api/admin/tools/:id removes archived tools from the search index without failing the save', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'draft',
    });
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
    });

    const response = await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'archived',
      })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ status: string }>;

    expect(body.data.status).toBe('archived');
    expect(typesenseDeleteDocumentMock).toHaveBeenCalledWith('tools', 'tool-1');
  });

  it('POST /api/admin/categories creates a category through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'AI Productivity',
        slug: 'ai-productivity',
        sortOrder: 30,
        isFeatured: false,
      })
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ slug: string }>;

    const createCall = categoryCreateMock.mock.lastCall as
      | [{ data: { slug: string } }]
      | undefined;

    expect(createCall?.[0].data.slug).toBe('ai-productivity');
    expect(body.data.slug).toBe('ai-productivity');
  });

  it('PATCH /api/admin/categories/:id updates a category through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/admin/categories/category-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'AI Writing Content',
        isFeatured: true,
      })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ name: string }>;

    expect(categoryUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'category-1' },
      }),
    );
    expect(body.data.name).toBe('AI Writing Content');
  });

  it('POST /api/admin/tags creates a tag through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/tags')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'Productivity',
        slug: 'productivity',
      })
      .expect(201);
    const body = response.body as unknown as WrappedBody<{ slug: string }>;

    const createCall = tagCreateMock.mock.lastCall as
      | [{ data: { slug: string } }]
      | undefined;

    expect(createCall?.[0].data.slug).toBe('productivity');
    expect(body.data.slug).toBe('productivity');
  });

  it('PATCH /api/admin/tags/:id updates a tag through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/admin/tags/tag-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'Content Writing',
      })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{ name: string }>;

    expect(tagUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'tag-1' },
      }),
    );
    expect(body.data.name).toBe('Content Writing');
  });

  it('POST /api/admin/tools rejects status=published on create (publish bypass prevention)', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        name: 'Bypass Tool',
        slug: 'bypass-tool',
        tagline: 'Try to publish on create',
        websiteUrl: 'https://example.com/bypass',
        pricingType: 'freemium',
        status: 'published',
        categoryIds: ['category-1'],
      })
      .expect(400);

    expect(toolCreateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for super_admin on a draft tool (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for editor on a draft tool (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for admin role on a draft tool (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdminRole()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for pending_review tools (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'pending_review',
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for rejected tools (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'rejected',
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=published for archived tools (publish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'archived',
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/draft-tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
      })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id allows status=published on an already published tool for content edits', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'published',
    });
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'published',
      tagline: 'Updated tagline for published tool',
    });

    const response = await request(app.getHttpServer())
      .patch('/api/admin/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({
        status: 'published',
        tagline: 'Updated tagline for published tool',
      })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      status: string;
      tagline: string;
    }>;

    expect(body.data.status).toBe('published');
    expect(body.data.tagline).toBe('Updated tagline for published tool');

    const updateCall = toolUpdateMock.mock.lastCall as
      | [{ where: { id: string }; data: { tagline: string } }]
      | undefined;
    expect(updateCall?.[0].where.id).toBe('tool-1');
    expect(updateCall?.[0].data.tagline).toBe(
      'Updated tagline for published tool',
    );

    const logCall = adminLogCreateMock.mock.lastCall as
      | [PublishAdminLogCreateArgs]
      | undefined;
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        action: 'edit_tool_published',
        entityType: 'tool',
        entityId: 'tool-1',
      }),
    );
  });

  it('POST /api/admin/tools/:id/publish (dedicated publish API) still successfully publishes a compliant draft tool', async () => {
    const publishedAt = new Date('2026-06-19T00:00:00.000Z');
    toolFindUniqueMock
      .mockResolvedValueOnce(draftToolRecord)
      .mockResolvedValueOnce(draftToolRecord);
    toolFindFirstMock.mockResolvedValueOnce(null);
    toolUpdateMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt,
    });

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      toolId: string;
      newStatus: string;
      publishedAt: string;
    }>;

    expect(body.data.toolId).toBe('draft-tool-1');
    expect(body.data.newStatus).toBe('published');
    expect(body.data.publishedAt).toBe(publishedAt.toISOString());

    const updateCall = toolUpdateMock.mock.lastCall as
      | [PublishToolUpdateArgs]
      | undefined;
    const logCall = adminLogCreateMock.mock.lastCall as
      | [PublishAdminLogCreateArgs]
      | undefined;

    expect(updateCall?.[0].data.status).toBe('published');
    expect(updateCall?.[0].data.publishedAt).toBeInstanceOf(Date);
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        action: 'publish_tool',
        entityType: 'tool',
        entityId: 'draft-tool-1',
      }),
    );
  });

  it('POST /api/admin/tools/:id/publish rejects repeated publish attempts with 409', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(409);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects requests without an admin token', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(401);
  });

  it('POST /api/admin/tools/:id/unpublish rejects editor role access', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginEditor()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(403);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects admin role access', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdminRole()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(403);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects missing confirmation', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: false, reviewNotes: 'reason' })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects missing reviewNotes', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: '' })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects whitespace-only reviewNotes', async () => {
    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: '   ' })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish rejects non-published tools with 409', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'draft',
    });

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(409);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish returns 404 for missing tools', async () => {
    toolFindUniqueMock.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .post('/api/admin/tools/missing-tool/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(404);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/unpublish unpubishes a published tool for super_admin', async () => {
    const unpublishedAt = new Date('2026-06-19T00:00:00.000Z');
    toolFindUniqueMock.mockResolvedValueOnce(toolRecord);
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
      publishedAt: null,
      updatedAt: unpublishedAt,
    });

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'Product discontinued.' })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      toolId: string;
      oldStatus: string;
      newStatus: string;
      unpublishedAt: string;
      searchSyncStatus: string;
    }>;

    expect(body.data.toolId).toBe('tool-1');
    expect(body.data.oldStatus).toBe('published');
    expect(body.data.newStatus).toBe('archived');
    expect(body.data.searchSyncStatus).toBe('synced');

    const updateCall = toolUpdateMock.mock.lastCall as
      | [{ where: { id: string }; data: { status: string; publishedAt: null } }]
      | undefined;
    const logCall = adminLogCreateMock.mock.lastCall as
      | [PublishAdminLogCreateArgs]
      | undefined;

    expect(updateCall?.[0].where).toEqual({ id: 'tool-1' });
    expect(updateCall?.[0].data.status).toBe('archived');
    expect(updateCall?.[0].data.publishedAt).toBeNull();
    expect(logCall?.[0].data).toEqual(
      expect.objectContaining({
        action: 'unpublish_tool',
        entityType: 'tool',
        entityId: 'tool-1',
      }),
    );
    expect(typesenseDeleteDocumentMock).toHaveBeenCalledWith('tools', 'tool-1');
  });

  it('POST /api/admin/tools/:id/unpublish returns searchSyncStatus=failed when search delete fails but still succeeds', async () => {
    toolFindUniqueMock.mockResolvedValueOnce(toolRecord);
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
      publishedAt: null,
    });
    typesenseDeleteDocumentMock.mockRejectedValueOnce(
      new Error('Typesense connection refused'),
    );

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      newStatus: string;
      searchSyncStatus: string;
      searchSyncError?: string;
    }>;

    expect(body.data.newStatus).toBe('archived');
    expect(body.data.searchSyncStatus).toBe('failed');
    expect(body.data.searchSyncError).toBe('Typesense connection refused');
    expect(toolUpdateMock).toHaveBeenCalled();
    expect(adminLogCreateMock).toHaveBeenCalled();
    // AdminLog should be updated with searchSyncStatus=failed
    const logUpdateCall = adminLogUpdateMock.mock.lastCall as
      | [
          {
            data: {
              metadata: { searchSyncStatus: string; searchSyncError?: string };
            };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('failed');
    expect(logUpdateCall?.[0].data.metadata.searchSyncError).toBe(
      'Typesense connection refused',
    );
  });

  it('PATCH /api/admin/tools/:id rejects status=archived for a published tool (unpublish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'published',
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ status: 'archived' })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
    expect(adminLogCreateMock).not.toHaveBeenCalled();
  });

  it('PATCH /api/admin/tools/:id rejects status=draft for a published tool (unpublish bypass prevention)', async () => {
    toolFindUniqueMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'published',
    });

    await request(app.getHttpServer())
      .patch('/api/admin/tools/tool-1')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ status: 'draft' })
      .expect(400);

    expect(toolUpdateMock).not.toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/publish returns searchSyncStatus=failed when search upsert fails but still succeeds', async () => {
    toolFindUniqueMock
      .mockResolvedValueOnce(draftToolRecord)
      .mockResolvedValueOnce(draftToolRecord);
    toolFindFirstMock.mockResolvedValueOnce(null);
    toolUpdateMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });
    typesenseUpsertDocumentMock.mockRejectedValueOnce(
      new Error('Typesense upsert failed'),
    );

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      newStatus: string;
      searchSyncStatus: string;
      searchSyncError?: string;
    }>;

    expect(body.data.newStatus).toBe('published');
    expect(body.data.searchSyncStatus).toBe('failed');
    expect(body.data.searchSyncError).toBe('Typesense upsert failed');
    expect(toolUpdateMock).toHaveBeenCalled();
    expect(adminLogCreateMock).toHaveBeenCalled();
  });

  it('POST /api/admin/tools/:id/publish AdminLog records searchSyncStatus=failed when sync fails', async () => {
    toolFindUniqueMock
      .mockResolvedValueOnce(draftToolRecord)
      .mockResolvedValueOnce(draftToolRecord);
    toolFindFirstMock.mockResolvedValueOnce(null);
    toolUpdateMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });
    typesenseUpsertDocumentMock.mockRejectedValueOnce(
      new Error('Typesense upsert failed'),
    );

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(200);

    const logUpdateCall = adminLogUpdateMock.mock.lastCall as
      | [
          {
            data: {
              metadata: { searchSyncStatus: string; searchSyncError?: string };
            };
          },
        ]
      | undefined;
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('failed');
    expect(logUpdateCall?.[0].data.metadata.searchSyncError).toBe(
      'Typesense upsert failed',
    );
  });

  it('POST /api/admin/tools/:id/publish AdminLog records searchSyncStatus=synced when sync succeeds', async () => {
    toolFindUniqueMock
      .mockResolvedValueOnce(draftToolRecord)
      .mockResolvedValueOnce(draftToolRecord);
    toolFindFirstMock.mockResolvedValueOnce(null);
    toolUpdateMock.mockResolvedValueOnce({
      ...draftToolRecord,
      status: 'published',
      publishedAt: new Date('2026-06-18T00:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/api/admin/tools/draft-tool-1/publish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true })
      .expect(200);

    const logUpdateCall = adminLogUpdateMock.mock.lastCall as
      | [{ data: { metadata: { searchSyncStatus: string } } }]
      | undefined;
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('synced');
  });

  it('POST /api/admin/tools/:id/unpublish AdminLog records searchSyncStatus=synced when sync succeeds', async () => {
    toolFindUniqueMock.mockResolvedValueOnce(toolRecord);
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
      publishedAt: null,
    });

    await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(200);

    const logUpdateCall = adminLogUpdateMock.mock.lastCall as
      | [{ data: { metadata: { searchSyncStatus: string } } }]
      | undefined;
    expect(logUpdateCall?.[0].data.metadata.searchSyncStatus).toBe('synced');
  });

  it('POST /api/admin/tools/:id/unpublish does not roll back Tool status when search sync fails', async () => {
    toolFindUniqueMock.mockResolvedValueOnce(toolRecord);
    toolUpdateMock.mockResolvedValueOnce({
      ...toolRecord,
      status: 'archived',
      publishedAt: null,
    });
    typesenseDeleteDocumentMock.mockRejectedValueOnce(
      new Error('Typesense connection refused'),
    );

    const response = await request(app.getHttpServer())
      .post('/api/admin/tools/tool-1/unpublish')
      .set('Authorization', `Bearer ${await loginAdmin()}`)
      .send({ confirm: true, reviewNotes: 'reason' })
      .expect(200);
    const body = response.body as unknown as WrappedBody<{
      newStatus: string;
      searchSyncStatus: string;
    }>;

    // Tool status is archived (not rolled back to published)
    expect(body.data.newStatus).toBe('archived');
    expect(body.data.searchSyncStatus).toBe('failed');
    // toolUpdate was called with status=archived
    const updateCall = toolUpdateMock.mock.lastCall as
      | [{ data: { status: string; publishedAt: null } }]
      | undefined;
    expect(updateCall?.[0].data.status).toBe('archived');
    expect(updateCall?.[0].data.publishedAt).toBeNull();
  });

  describe('POST /api/admin/tools/:id/mark-reviewed', () => {
    it('returns 403 Forbidden for editor', async () => {
      await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginEditor()}`)
        .send({ confirm: true, reviewNotes: 'QC passed' })
        .expect(403);
    });

    it('returns 400 Bad Request when confirm is missing or false', async () => {
      await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ confirm: false, reviewNotes: 'QC passed' })
        .expect(400);

      await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ reviewNotes: 'QC passed' })
        .expect(400);
    });

    it('returns 400 Bad Request when reviewNotes is missing or empty', async () => {
      await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ confirm: true, reviewNotes: ' ' })
        .expect(400);
    });

    it('returns 409 Conflict when tool status is not published', async () => {
      toolFindUniqueMock.mockResolvedValueOnce({
        ...toolRecord,
        status: 'draft',
      });

      await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ confirm: true, reviewNotes: 'QC passed' })
        .expect(409);
    });

    it('returns 200 OK and updates tool state for admin or super_admin', async () => {
      const editedTool = {
        ...toolRecord,
        status: 'published',
        reviewRequired: true,
        lastEditedAfterPublishAt: new Date(),
      };
      toolFindUniqueMock.mockResolvedValueOnce(editedTool);
      toolUpdateMock.mockResolvedValueOnce({
        ...editedTool,
        reviewRequired: false,
        lastReviewedAt: new Date(),
      });

      const response = await request(app.getHttpServer())
        .post('/api/admin/tools/tool-1/mark-reviewed')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ confirm: true, reviewNotes: 'Verified price changes' })
        .expect(200);

      const body = response.body as unknown as WrappedBody<{
        toolId: string;
        status: string;
        reviewRequired: boolean;
        lastReviewedAt: string;
      }>;

      expect(body.data.toolId).toBe('tool-1');
      expect(body.data.status).toBe('published');
      expect(body.data.reviewRequired).toBe(false);
      expect(body.data.lastReviewedAt).toBeDefined();

      const updateCall = toolUpdateMock.mock.lastCall as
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

      const logCall = adminLogCreateMock.mock.lastCall as
        | [{ data: { action: string; entityType: string; entityId: string } }]
        | undefined;
      expect(logCall?.[0].data.action).toBe('review_tool_edit');
      expect(logCall?.[0].data.entityType).toBe('tool');
      expect(logCall?.[0].data.entityId).toBe('tool-1');
    });
  });

  describe('PATCH /api/admin/tools/:id - Published tool auto-marking', () => {
    it('sets reviewRequired=true and logs edit_tool_published when editing published tool', async () => {
      const originalTool = {
        ...toolRecord,
        status: 'published',
        reviewRequired: false,
      };
      toolFindUniqueMock.mockResolvedValueOnce(originalTool);
      toolUpdateMock.mockResolvedValueOnce({
        ...originalTool,
        name: 'New Tool Name',
        reviewRequired: true,
        lastEditedAfterPublishAt: new Date(),
      });

      const response = await request(app.getHttpServer())
        .patch('/api/admin/tools/tool-1')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ name: 'New Tool Name' })
        .expect(200);

      const body = response.body as unknown as WrappedBody<{
        id: string;
        name: string;
        reviewRequired?: boolean;
      }>;

      expect(body.data.name).toBe('New Tool Name');
      const updateCall = toolUpdateMock.mock.lastCall as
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
      expect(updateCall?.[0].data.name).toBe('New Tool Name');
      expect(updateCall?.[0].data.reviewRequired).toBe(true);
      expect(updateCall?.[0].data.lastEditedAfterPublishAt).toBeInstanceOf(
        Date,
      );

      const logCall = adminLogCreateMock.mock.lastCall as
        | [{ data: { action: string; entityType: string; entityId: string } }]
        | undefined;
      expect(logCall?.[0].data.action).toBe('edit_tool_published');
      expect(logCall?.[0].data.entityType).toBe('tool');
      expect(logCall?.[0].data.entityId).toBe('tool-1');
    });

    it('does not set reviewRequired when editing draft tool', async () => {
      const originalDraft = {
        ...toolRecord,
        status: 'draft',
        reviewRequired: false,
      };
      toolFindUniqueMock.mockResolvedValueOnce(originalDraft);
      toolUpdateMock.mockResolvedValueOnce({
        ...originalDraft,
        name: 'New Draft Name',
      });

      await request(app.getHttpServer())
        .patch('/api/admin/tools/tool-1')
        .set('Authorization', `Bearer ${await loginAdminRole()}`)
        .send({ name: 'New Draft Name' })
        .expect(200);

      const updateCall = toolUpdateMock.mock.lastCall as
        | [
            {
              where: { id: string };
              data: { name: string; reviewRequired: boolean };
            },
          ]
        | undefined;
      expect(updateCall?.[0].where.id).toBe('tool-1');
      expect(updateCall?.[0].data.name).toBe('New Draft Name');
      expect(updateCall?.[0].data.reviewRequired).toBe(false);

      const logCalls = adminLogCreateMock.mock.calls;
      const hasPublishedEditLog = logCalls.some(
        (call: [{ data: { action: string } }]) =>
          call[0]?.data?.action === 'edit_tool_published',
      );
      expect(hasPublishedEditLog).toBe(false);
    });
  });
});
