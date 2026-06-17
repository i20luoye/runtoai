import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { PrismaService } from '../src/database/prisma.service';
import { RedisService } from '../src/redis/redis.service';
import { TypesenseService } from '../src/typesense/typesense.service';
import { AppModule } from './../src/app.module';

type HealthBody = {
  success: true;
  data: {
    status: 'ok';
    service: string;
    timestamp: string;
  };
};

describe('Health endpoints (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({ $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) })
      .overrideProvider(RedisService)
      .useValue({ ping: jest.fn().mockResolvedValue('PONG') })
      .overrideProvider(TypesenseService)
      .useValue({ health: jest.fn().mockResolvedValue({ ok: true }) })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new ResponseInterceptor());
    await app.init();
  });

  it('GET /api/health returns wrapped service status', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health')
      .expect(200);
    const body = response.body as unknown as HealthBody;

    expect(body).toEqual({
      success: true,
      data: {
        status: 'ok',
        service: 'api',
        timestamp: body.data.timestamp,
      },
    });
    expect(typeof body.data.timestamp).toBe('string');
  });

  it.each([
    ['/api/health/db', 'database'],
    ['/api/health/redis', 'redis'],
    ['/api/health/typesense', 'typesense'],
  ])('GET %s returns dependency status', async (path, service) => {
    const response = await request(app.getHttpServer()).get(path).expect(200);
    const body = response.body as unknown as HealthBody;

    expect(body).toEqual({
      success: true,
      data: {
        status: 'ok',
        service,
        timestamp: body.data.timestamp,
      },
    });
    expect(typeof body.data.timestamp).toBe('string');
  });

  afterEach(async () => {
    await app.close();
  });
});
