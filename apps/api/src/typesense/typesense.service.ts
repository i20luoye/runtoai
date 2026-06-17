import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'typesense';
import type { HealthResponse } from 'typesense/lib/Typesense/Health';

@Injectable()
export class TypesenseService {
  private readonly client: Client;

  constructor(configService: ConfigService) {
    this.client = new Client({
      nodes: [
        {
          host: configService.get<string>('typesense.host', 'localhost'),
          port: configService.get<number>('typesense.port', 8108),
          protocol: configService.get<string>('typesense.protocol', 'http'),
        },
      ],
      apiKey: configService.get<string>(
        'typesense.apiKey',
        'runtoai_typesense_key',
      ),
      connectionTimeoutSeconds: 3,
    });
  }

  async health(): Promise<HealthResponse> {
    return await this.client.health.retrieve();
  }
}
