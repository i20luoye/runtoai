import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';
import { RedisService } from '../redis/redis.service';
import { TypesenseService } from '../typesense/typesense.service';

type HealthStatus = {
  status: 'ok';
  service: string;
  timestamp: string;
};

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly typesense: TypesenseService,
  ) {}

  getApiHealth(): HealthStatus {
    return this.createStatus('api');
  }

  async getDatabaseHealth(): Promise<HealthStatus> {
    await this.prisma.$queryRaw`SELECT 1`;
    return this.createStatus('database');
  }

  async getRedisHealth(): Promise<HealthStatus> {
    await this.redis.ping();
    return this.createStatus('redis');
  }

  async getTypesenseHealth(): Promise<HealthStatus> {
    await this.typesense.health();
    return this.createStatus('typesense');
  }

  private createStatus(service: string): HealthStatus {
    return {
      status: 'ok',
      service,
      timestamp: new Date().toISOString(),
    };
  }
}
