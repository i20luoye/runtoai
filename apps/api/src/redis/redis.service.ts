import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;

  constructor(configService: ConfigService) {
    this.client = new Redis(configService.get<string>('redis.url') ?? '', {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
  }

  async ping() {
    if (this.client.status === 'wait') {
      await this.client.connect();
    }

    return this.client.ping();
  }

  onModuleDestroy() {
    this.client.disconnect();
  }
}
