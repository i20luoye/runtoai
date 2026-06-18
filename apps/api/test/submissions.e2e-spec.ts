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

const mockSubmission = {
  id: 'submission-1',
  name: 'SuperImage AI',
  slug: 'superimage-ai',
  websiteUrl: 'https://superimage.ai',
  logoUrl: 'https://superimage.ai/logo.png',
  tagline: 'High quality image scaling',
  description: 'Scale up images using AI models',
  pricingType: 'freemium',
  categoryId: 'category-1',
  tagIds: ['tag-1'],
  submitterName: 'Alice',
  submitterEmail: 'submitter@example.com',
  submitterNote: 'Please add this',
  adminNote: null,
  status: 'pending',
  convertedToolId: null,
  convertedAt: null,
  reviewedAt: null,
  createdAt: new Date('2026-06-17T00:00:00.000Z'),
  updatedAt: new Date('2026-06-17T00:00:00.000Z'),
};

const mockCategory = {
  id: 'category-1',
  name: 'AI Image Editing',
  slug: 'ai-image-editing',
};

const mockTool = {
  id: 'tool-1',
  name: 'SuperImage AI',
  slug: 'superimage-ai',
  websiteUrl: 'https://superimage.ai',
  status: 'draft',
  pricingType: 'freemium',
  categories: [],
  tags: [],
};

// Mock handlers
const submissionCreateMock = jest.fn().mockResolvedValue(mockSubmission);
const submissionFindManyMock = jest.fn().mockResolvedValue([mockSubmission]);
const submissionFindUniqueMock = jest.fn().mockResolvedValue({
  ...mockSubmission,
  category: mockCategory,
});
const submissionFindFirstMock = jest.fn().mockResolvedValue(null);
const submissionUpdateMock = jest.fn().mockResolvedValue({
  ...mockSubmission,
  status: 'approved',
  reviewedAt: new Date(),
});
const submissionCountMock = jest.fn().mockResolvedValue(1);

const adminFindUniqueMock = jest.fn().mockResolvedValue(adminRecord);

const toolCreateMock = jest.fn().mockResolvedValue(mockTool);
const toolFindFirstMock = jest.fn().mockResolvedValue(null);
const toolFindUniqueMock = jest.fn().mockResolvedValue(null);

const categoryFindUniqueMock = jest.fn().mockResolvedValue(mockCategory);

describe('Tool Submissions and Admin review workflow (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    toolSubmission: {
      create: submissionCreateMock,
      findMany: submissionFindManyMock,
      findUnique: submissionFindUniqueMock,
      findFirst: submissionFindFirstMock,
      update: submissionUpdateMock,
      count: submissionCountMock,
    },
    admin: {
      findUnique: adminFindUniqueMock,
    },
    tool: {
      create: toolCreateMock,
      findFirst: toolFindFirstMock,
      findUnique: toolFindUniqueMock,
    },
    category: {
      findUnique: categoryFindUniqueMock,
    },
    $transaction: jest.fn((callback: (tx: typeof prismaMock) => unknown) =>
      callback(prismaMock),
    ),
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

  describe('Public submissions (POST /api/submissions)', () => {
    it('should successfully create a new submission', async () => {
      const payload = {
        name: 'SuperImage AI',
        websiteUrl: 'https://superimage.ai',
        tagline: 'High quality image scaling',
        description: 'Scale up images using AI models',
        pricingType: 'freemium',
        categoryId: 'category-1',
        submitterEmail: 'submitter@example.com',
      };

      submissionFindFirstMock.mockResolvedValueOnce(null); // No duplicate submission
      toolFindFirstMock.mockResolvedValueOnce(null); // No duplicate tool
      categoryFindUniqueMock.mockResolvedValueOnce(mockCategory);

      const response = await request(app.getHttpServer())
        .post('/api/submissions')
        .send(payload)
        .expect(201);

      const body = response.body as unknown as WrappedBody<Record<string, any>>;
      expect(body.success).toBe(true);
      expect(body.data.name).toBe(payload.name);
      expect(body.data.status).toBe('pending');
      expect(submissionCreateMock).toHaveBeenCalled();
    });

    it('should return 400 when name or websiteUrl is missing', async () => {
      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({ name: 'SuperImage AI' }) // Missing websiteUrl
        .expect(400);

      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({ websiteUrl: 'https://superimage.ai' }) // Missing name
        .expect(400);
    });

    it('should return 400 for invalid URLs', async () => {
      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({
          name: 'SuperImage AI',
          websiteUrl: 'not-a-valid-url',
        })
        .expect(400);
    });

    it('should return 400 for invalid submitter emails', async () => {
      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({
          name: 'SuperImage AI',
          websiteUrl: 'https://superimage.ai',
          submitterEmail: 'not-a-valid-email',
        })
        .expect(400);
    });

    it('should block spam via honeypot websiteTitle field', async () => {
      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({
          name: 'Spam Tool',
          websiteUrl: 'https://spam.com',
          websiteTitle: 'Autofilled spam title', // spam triggers honeypot
        })
        .expect(400);
    });

    it('should block duplicates if websiteUrl already registered in Tools', async () => {
      toolFindFirstMock.mockResolvedValueOnce({ id: 'existing-tool' }); // Duplicate found in Tools

      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({
          name: 'SuperImage AI',
          websiteUrl: 'https://superimage.ai',
        })
        .expect(400);
    });

    it('should block duplicates if websiteUrl is under pending submission review', async () => {
      submissionFindFirstMock.mockResolvedValueOnce({
        id: 'existing-submission',
      }); // Duplicate submission

      await request(app.getHttpServer())
        .post('/api/submissions')
        .send({
          name: 'SuperImage AI',
          websiteUrl: 'https://superimage.ai',
        })
        .expect(400);
    });
  });

  describe('Admin Submissions APIs Guard Protection', () => {
    it('should return 401 for unauthorized admin routes', async () => {
      await request(app.getHttpServer())
        .get('/api/admin/submissions')
        .expect(401);
      await request(app.getHttpServer())
        .get('/api/admin/submissions/1')
        .expect(401);
      await request(app.getHttpServer())
        .patch('/api/admin/submissions/1')
        .send({})
        .expect(401);
      await request(app.getHttpServer())
        .post('/api/admin/submissions/1/convert-to-tool')
        .expect(401);
      await request(app.getHttpServer())
        .delete('/api/admin/submissions/1')
        .expect(401);
    });
  });

  describe('Admin Submissions Workflows', () => {
    it('should allow admin to list submissions', async () => {
      const token = await loginAdmin();

      const response = await request(app.getHttpServer())
        .get('/api/admin/submissions')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const body = response.body as unknown as WrappedBody<{ items: any[] }>;
      expect(body.success).toBe(true);
      expect(body.data.items).toBeDefined();
      expect(body.data.items.length).toBe(1);
      expect(submissionFindManyMock).toHaveBeenCalled();
    });

    it('should allow admin to edit status/adminNote of a submission', async () => {
      const token = await loginAdmin();
      const payload = {
        status: 'approved',
        adminNote: 'Verified, valid tool',
      };

      submissionFindUniqueMock.mockResolvedValueOnce(mockSubmission);

      const response = await request(app.getHttpServer())
        .patch('/api/admin/submissions/submission-1')
        .set('Authorization', `Bearer ${token}`)
        .send(payload)
        .expect(200);

      const body = response.body as unknown as WrappedBody<Record<string, any>>;
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('approved');
      expect(submissionUpdateMock).toHaveBeenCalled();
    });

    it('should allow admin to convert submission to tool draft', async () => {
      const token = await loginAdmin();

      // Ensure clean state for conversion
      submissionFindUniqueMock.mockResolvedValueOnce({
        ...mockSubmission,
        status: 'pending',
      });
      toolFindFirstMock.mockResolvedValueOnce(null); // Not registered
      toolFindUniqueMock.mockResolvedValueOnce(null); // Slug unique

      const response = await request(app.getHttpServer())
        .post('/api/admin/submissions/submission-1/convert-to-tool')
        .set('Authorization', `Bearer ${token}`)
        .expect(201);

      const body = response.body as unknown as WrappedBody<Record<string, any>>;
      expect(body.success).toBe(true);
      expect(body.data.id).toBe('tool-1');
      expect(body.data.status).toBe('draft'); // Verified draft state
      expect(toolCreateMock).toHaveBeenCalled();
    });

    it('should prevent converting already converted submissions', async () => {
      const token = await loginAdmin();

      // Mock submission as already converted
      submissionFindUniqueMock.mockResolvedValueOnce({
        ...mockSubmission,
        status: 'converted',
        convertedToolId: 'tool-1',
      });

      await request(app.getHttpServer())
        .post('/api/admin/submissions/submission-1/convert-to-tool')
        .set('Authorization', `Bearer ${token}`)
        .expect(400); // Rejects duplicate conversions
    });
  });

  describe('Public route exposure checks', () => {
    it('should not expose submission lists or details to public', async () => {
      // Test that list or details get endpoints do not exist on the public side
      await request(app.getHttpServer()).get('/api/submissions').expect(404);
      await request(app.getHttpServer())
        .get('/api/submissions/submission-1')
        .expect(404);
    });
  });
});
