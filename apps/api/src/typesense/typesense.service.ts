import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'typesense';
import type { CollectionCreateSchema } from 'typesense/lib/Typesense/Collections';
import type { HealthResponse } from 'typesense/lib/Typesense/Health';

type TypesenseDocument = Record<string, unknown>;
type TypesenseSearchParams = Record<string, unknown>;
type TypesenseSearchResult = {
  found?: number;
  page?: number;
  hits?: Array<{ document?: TypesenseDocument }>;
};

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

  async createCollection(schema: CollectionCreateSchema): Promise<unknown> {
    return await this.client.collections().create(schema);
  }

  async retrieveCollection(name: string): Promise<Record<string, unknown>> {
    return (await this.client
      .collections(name)
      .retrieve()) as unknown as Record<string, unknown>;
  }

  async deleteCollection(name: string): Promise<unknown> {
    return await this.client.collections(name).delete();
  }

  async importDocuments(
    collectionName: string,
    documents: TypesenseDocument[],
  ): Promise<unknown> {
    if (!documents.length) {
      return [];
    }

    return await this.client
      .collections(collectionName)
      .documents()
      .import(documents, { action: 'upsert' });
  }

  async upsertDocument(
    collectionName: string,
    document: TypesenseDocument,
  ): Promise<unknown> {
    return await this.client
      .collections(collectionName)
      .documents()
      .upsert(document);
  }

  async deleteDocument(
    collectionName: string,
    documentId: string,
  ): Promise<unknown> {
    return await this.client
      .collections(collectionName)
      .documents(documentId)
      .delete();
  }

  async searchDocuments(
    collectionName: string,
    params: TypesenseSearchParams,
  ): Promise<TypesenseSearchResult> {
    return (await this.client
      .collections(collectionName)
      .documents()
      .search(params)) as TypesenseSearchResult;
  }
}
