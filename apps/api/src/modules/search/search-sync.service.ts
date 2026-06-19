import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ToolStatus } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import {
  searchToolInclude,
  SearchToolRecord,
  TypesenseToolIndexService,
} from './typesense-tool-index.service';

@Injectable()
export class SearchSyncService {
  private readonly logger = new Logger(SearchSyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly indexService: TypesenseToolIndexService,
  ) {}

  async reindexPublishedTools() {
    await this.indexService.createFreshCollection();
    const tools = await this.prisma.tool.findMany({
      where: { status: ToolStatus.published },
      include: searchToolInclude,
      orderBy: [{ updatedAt: 'desc' }],
    });

    await this.indexService.importTools(tools);

    return { syncedCount: tools.length };
  }

  async syncToolById(toolId: string) {
    const tool = await this.prisma.tool.findUnique({
      where: { id: toolId },
      include: searchToolInclude,
    });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    await this.syncTool(tool);
    return { synced: true };
  }

  async syncTool(tool: SearchToolRecord) {
    if (tool.status === ToolStatus.published) {
      await this.indexService.upsertTool(tool);
      return;
    }

    await this.removeTool(tool.id);
  }

  /**
   * Strict variant of syncTool that does NOT swallow search index errors.
   * Used by ToolsService.syncSearchIndex for publish/unpublish/create/update
   * so that the caller can truthfully report searchSyncStatus.
   */
  async syncToolStrict(tool: SearchToolRecord) {
    if (tool.status === ToolStatus.published) {
      await this.indexService.upsertTool(tool);
      return;
    }

    await this.removeToolStrict(tool.id);
  }

  async removeTool(toolId: string) {
    try {
      await this.indexService.deleteTool(toolId);
    } catch (error) {
      this.logger.warn(
        `Search index delete skipped for ${toolId}: ${this.errorMessage(error)}`,
      );
    }
  }

  /**
   * Strict variant of removeTool that throws on failure.
   * Used by syncToolStrict so callers can detect real failures.
   */
  async removeToolStrict(toolId: string) {
    await this.indexService.deleteTool(toolId);
  }

  async removeToolById(toolId: string) {
    await this.removeTool(toolId);
    return { deleted: true };
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
