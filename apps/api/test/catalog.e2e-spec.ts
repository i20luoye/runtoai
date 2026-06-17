import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { PrismaService } from '../src/database/prisma.service';
import { AppModule } from './../src/app.module';

type WrappedBody<T> = {
  success: true;
  data: T;
};

const categoryRecord = {
  id: 'category-1',
  name: 'AI Writing',
  slug: 'ai-writing',
  description: 'AI writing tools',
  parentId: null,
  sortOrder: 20,
  isFeatured: true,
};

const tagRecord = {
  id: 'tag-1',
  name: 'Writing',
  slug: 'writing',
  description: 'Writing tag',
  sortOrder: 10,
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
const toolFindManyMock = jest.fn().mockResolvedValue([toolRecord]);
const toolFindFirstMock = jest.fn().mockResolvedValue(toolRecord);
const toolFindUniqueMock = jest.fn().mockResolvedValue(toolRecord);
const toolCreateMock = jest
  .fn()
  .mockResolvedValue({ ...toolRecord, status: 'draft' });
const toolUpdateMock = jest
  .fn()
  .mockResolvedValue({ ...toolRecord, status: 'published' });

describe('Catalog and admin tool APIs (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    category: {
      findMany: categoryFindManyMock,
      create: categoryCreateMock,
      update: categoryUpdateMock,
    },
    tag: {
      findMany: tagFindManyMock,
      create: tagCreateMock,
      update: tagUpdateMock,
    },
    tool: {
      findMany: toolFindManyMock,
      findFirst: toolFindFirstMock,
      findUnique: toolFindUniqueMock,
      create: toolCreateMock,
      update: toolUpdateMock,
    },
    $transaction: jest.fn((callback: (tx: typeof prismaMock) => unknown) =>
      callback(prismaMock),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new ResponseInterceptor());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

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

  it('GET /api/tools only queries published tools for the public list', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/tools')
      .expect(200);
    const body = response.body as unknown as WrappedBody<
      Array<{ slug: string }>
    >;
    const findManyCall = toolFindManyMock.mock.lastCall as
      | [{ where?: { status?: string } }]
      | undefined;
    const callArg = findManyCall?.[0];

    expect(callArg?.where?.status).toBe('published');
    expect(body.data).toEqual([
      expect.objectContaining({
        name: 'Run Writer',
        slug: 'run-writer',
      }),
    ]);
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

  it('GET /api/admin/tools/:id returns an editable tool detail', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/admin/tools/tool-1')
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

  it('POST /api/admin/tools creates a tool through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/tools')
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
  });

  it('PATCH /api/admin/tools/:id updates a tool through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/admin/tools/tool-1')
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
  });

  it('POST /api/admin/categories creates a category through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/categories')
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
});
