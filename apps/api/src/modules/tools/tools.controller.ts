import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

import { ToolQueryDto } from './dto/tool-query.dto';
import { PaginatedToolListDto, ToolDetailDto } from './dto/tool-response.dto';
import { ToolsService } from './tools.service';

@ApiTags('tools')
@Controller('tools')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  @Get()
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'pricingType', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiOkResponse({ type: PaginatedToolListDto })
  findPublishedTools(
    @Query() query: ToolQueryDto,
  ): Promise<PaginatedToolListDto> {
    return this.toolsService.findPublishedTools(query);
  }

  @Get(':slug')
  @ApiParam({ name: 'slug' })
  @ApiOkResponse({ type: ToolDetailDto })
  findPublishedToolBySlug(@Param('slug') slug: string): Promise<ToolDetailDto> {
    return this.toolsService.findPublishedToolBySlug(slug);
  }
}
