import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { Prisma, ToolStatus } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import { TypesenseService } from '../../typesense/typesense.service';
import { toToolListItem } from '../tools/mappers/tool.mapper';
import {
  SearchStatusResponseDto,
  SearchToolListDto,
} from './dto/search-response.dto';
import { SearchToolQueryDto } from './dto/search-tool-query.dto';

export const TOOLS_COLLECTION = 'tools';

export const searchToolInclude = {
  categories: {
    include: { category: true },
    orderBy: { sortOrder: 'asc' },
  },
  tags: {
    include: { tag: true },
  },
  content: true,
  faqs: {
    orderBy: { sortOrder: 'asc' },
  },
  seoMeta: true,
} satisfies Prisma.ToolInclude;

export type SearchToolRecord = Prisma.ToolGetPayload<{
  include: typeof searchToolInclude;
}>;

@Injectable()
export class TypesenseToolIndexService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly typesense: TypesenseService,
  ) {}

  async search(query: SearchToolQueryDto): Promise<SearchToolListDto> {
    const page = this.parsePositiveInt(query.page, 1);
    const limit = Math.min(this.parsePositiveInt(query.limit, 12), 48);

    try {
      const result = await this.typesense.searchDocuments(TOOLS_COLLECTION, {
        q: query.q?.trim() || '*',
        query_by: 'name,slug,shortDescription,website,categoryNames,tagNames',
        filter_by: this.buildFilter(query),
        sort_by: 'isFeatured:desc,publishedAt:desc,updatedAt:desc',
        page,
        per_page: limit,
      });
      const ids = (result.hits ?? [])
        .map((hit) => hit.document?.id)
        .filter((id): id is string => typeof id === 'string');
      const tools = ids.length
        ? await this.prisma.tool.findMany({
            where: { id: { in: ids }, status: ToolStatus.published },
            include: searchToolInclude,
          })
        : [];
      const toolsById = new Map(tools.map((tool) => [tool.id, tool]));
      const total = Number(result.found ?? tools.length);

      return {
        items: ids
          .map((id) => toolsById.get(id))
          .filter((tool): tool is SearchToolRecord => Boolean(tool))
          .map(toToolListItem),
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      };
    } catch (error) {
      throw new ServiceUnavailableException(
        `Typesense search failed: ${this.errorMessage(error)}`,
      );
    }
  }

  async createFreshCollection() {
    await this.deleteCollectionIfExists();
    await this.typesense.createCollection({
      name: TOOLS_COLLECTION,
      fields: [
        { name: 'id', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'slug', type: 'string' },
        { name: 'website', type: 'string', optional: true },
        { name: 'logoUrl', type: 'string', optional: true },
        { name: 'shortDescription', type: 'string', optional: true },
        { name: 'pricingType', type: 'string', facet: true },
        { name: 'status', type: 'string', facet: true },
        { name: 'categorySlugs', type: 'string[]', facet: true },
        { name: 'categoryNames', type: 'string[]' },
        { name: 'tagSlugs', type: 'string[]', facet: true },
        { name: 'tagNames', type: 'string[]' },
        { name: 'isFeatured', type: 'bool', facet: true },
        { name: 'publishedAt', type: 'int64' },
        { name: 'updatedAt', type: 'int64' },
        { name: 'createdAt', type: 'int64' },
      ],
      default_sorting_field: 'updatedAt',
    });
  }

  async importTools(tools: SearchToolRecord[]) {
    await this.typesense.importDocuments(
      TOOLS_COLLECTION,
      tools
        .filter((tool) => tool.status === ToolStatus.published)
        .map((tool) => this.toDocument(tool)),
    );
  }

  async upsertTool(tool: SearchToolRecord) {
    await this.typesense.upsertDocument(
      TOOLS_COLLECTION,
      this.toDocument(tool),
    );
  }

  async deleteTool(toolId: string) {
    await this.typesense.deleteDocument(TOOLS_COLLECTION, toolId);
  }

  async status(): Promise<SearchStatusResponseDto> {
    try {
      await this.typesense.health();

      try {
        const collection =
          await this.typesense.retrieveCollection(TOOLS_COLLECTION);

        return {
          connected: true,
          toolsCollectionExists: true,
          documentCount: Number(collection.num_documents ?? 0),
          error: null,
        };
      } catch (error) {
        return {
          connected: true,
          toolsCollectionExists: false,
          documentCount: 0,
          error: this.errorMessage(error),
        };
      }
    } catch (error) {
      return {
        connected: false,
        toolsCollectionExists: false,
        documentCount: 0,
        error: this.errorMessage(error),
      };
    }
  }

  toDocument(tool: SearchToolRecord) {
    return {
      id: tool.id,
      name: tool.name,
      slug: tool.slug,
      website: tool.websiteUrl,
      logoUrl: tool.logoUrl ?? '',
      shortDescription: tool.tagline ?? tool.description ?? '',
      pricingType: tool.pricingType,
      status: tool.status,
      categorySlugs: tool.categories.map(({ category }) => category.slug),
      categoryNames: tool.categories.map(({ category }) => category.name),
      tagSlugs: tool.tags.map(({ tag }) => tag.slug),
      tagNames: tool.tags.map(({ tag }) => tag.name),
      isFeatured: tool.isFeatured,
      publishedAt: (tool.publishedAt ?? tool.updatedAt).getTime(),
      updatedAt: tool.updatedAt.getTime(),
      createdAt: tool.createdAt.getTime(),
    };
  }

  private async deleteCollectionIfExists() {
    try {
      await this.typesense.deleteCollection(TOOLS_COLLECTION);
    } catch {
      // Missing collection is expected on first setup.
    }
  }

  private buildFilter(query: SearchToolQueryDto) {
    const filters = ['status:=published'];

    if (query.category) {
      filters.push(
        `categorySlugs:=[${this.escapeFilterValue(query.category)}]`,
      );
    }

    if (query.tag) {
      filters.push(`tagSlugs:=[${this.escapeFilterValue(query.tag)}]`);
    }

    if (query.pricingType) {
      filters.push(`pricingType:=${this.escapeFilterValue(query.pricingType)}`);
    }

    return filters.join(' && ');
  }

  private parsePositiveInt(value: string | undefined, fallback: number) {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  }

  private escapeFilterValue(value: string) {
    return `\`${value.replaceAll('`', '\\`')}\``;
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown Typesense error';
  }
}
