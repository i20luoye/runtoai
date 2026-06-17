import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../../common/decorators/roles.decorator';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  SearchDeleteToolResponseDto,
  SearchReindexResponseDto,
  SearchStatusResponseDto,
  SearchSyncToolResponseDto,
} from './dto/search-response.dto';
import { SearchSyncService } from './search-sync.service';
import { TypesenseToolIndexService } from './typesense-tool-index.service';

@ApiTags('admin-search')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@Controller('admin/search')
export class AdminSearchController {
  constructor(
    private readonly syncService: SearchSyncService,
    private readonly indexService: TypesenseToolIndexService,
  ) {}

  @Get('status')
  @ApiOkResponse({ type: SearchStatusResponseDto })
  status(): Promise<SearchStatusResponseDto> {
    return this.indexService.status();
  }

  @Post('reindex-tools')
  @ApiCreatedResponse({ type: SearchReindexResponseDto })
  reindexTools(): Promise<SearchReindexResponseDto> {
    return this.syncService.reindexPublishedTools();
  }

  @Post('sync-tool/:id')
  @ApiParam({ name: 'id' })
  @ApiCreatedResponse({ type: SearchSyncToolResponseDto })
  syncTool(@Param('id') id: string): Promise<SearchSyncToolResponseDto> {
    return this.syncService.syncToolById(id);
  }

  @Delete('tools/:id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: SearchDeleteToolResponseDto })
  deleteTool(@Param('id') id: string): Promise<SearchDeleteToolResponseDto> {
    return this.syncService.removeToolById(id);
  }
}
