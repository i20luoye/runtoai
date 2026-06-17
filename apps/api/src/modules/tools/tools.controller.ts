import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

import { ToolQueryDto } from './dto/tool-query.dto';
import { ToolDetailDto, ToolListItemDto } from './dto/tool-response.dto';
import { ToolsService } from './tools.service';

@ApiTags('tools')
@Controller('tools')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  @Get()
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiOkResponse({ type: [ToolListItemDto] })
  findPublishedTools(@Query() query: ToolQueryDto): Promise<ToolListItemDto[]> {
    return this.toolsService.findPublishedTools(query);
  }

  @Get(':slug')
  @ApiParam({ name: 'slug' })
  @ApiOkResponse({ type: ToolDetailDto })
  findPublishedToolBySlug(@Param('slug') slug: string): Promise<ToolDetailDto> {
    return this.toolsService.findPublishedToolBySlug(slug);
  }
}
