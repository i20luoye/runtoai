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
  name: 'AI 写作文本',
  slug: 'ai-writing',
  description: 'AI 写作工具',
  parentId: null,
  sortOrder: 20,
};

const tagRecord = {
  id: 'tag-1',
  name: '写作',
  slug: 'writing',
  description: '写作标签',
  sortOrder: 10,
};

const toolRecord = {
  id: 'tool-1',
  name: 'Run Writer',
  slug: 'run-writer',
  tagline: '快速生成营销文案',
  description: '面向内容团队的 AI 写作工具',
  websiteUrl: 'https://example.com/run-writer',
  logoUrl: null,
  status: 'published',
  pricingType: 'freemium',
  publishedAt: new Date('2026-06-17T00:00:00.000Z'),
  categories: [{ category: categoryRecord }],
  tags: [{ tag: tagRecord }],
  content: {
    overview: '适合写作和改稿。',
    features: ['长文生成'],
    useCases: ['营销文案'],
    pros: ['上手快'],
    cons: ['高级功能收费'],
  },
  faqs: [
    {
      id: 'faq-1',
      question: '是否免费？',
      answer: '提供免费额度。',
      sortOrder: 0,
    },
  ],
  seoMeta: {
    title: 'Run Writer',
    description: 'Run Writer 工具介绍',
    keywords: ['AI 写作'],
  },
};

const categoryFindManyMock = jest.fn().mockResolvedValue([categoryRecord]);
const tagFindManyMock = jest.fn().mockResolvedValue([tagRecord]);
const toolFindManyMock = jest.fn().mockResolvedValue([toolRecord]);
const toolFindFirstMock = jest.fn().mockResolvedValue(toolRecord);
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
    },
    tag: {
      findMany: tagFindManyMock,
    },
    tool: {
      findMany: toolFindManyMock,
      findFirst: toolFindFirstMock,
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

  it('GET /api/categories returns category DTOs', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/categories')
      .expect(200);
    const body = response.body as unknown as WrappedBody<
      Array<{ slug: string }>
    >;

    expect(body.data).toEqual([
      expect.objectContaining({
        name: 'AI 写作文本',
        slug: 'ai-writing',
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
        name: '写作',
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

  it('POST /api/admin/tools creates a tool through the admin API', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/admin/tools')
      .send({
        name: 'Run Writer',
        slug: 'run-writer',
        tagline: '快速生成营销文案',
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
});
