import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import { TagDetailDto, TagDto } from './dto/tag.dto';
import { TagsService } from './tags.service';

@ApiTags('tags')
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @ApiOkResponse({ type: [TagDto] })
  findAll(): Promise<TagDto[]> {
    return this.tagsService.findAll();
  }

  @Get(':slug')
  @ApiParam({ name: 'slug' })
  @ApiOkResponse({ type: TagDetailDto })
  findBySlug(@Param('slug') slug: string): Promise<TagDetailDto> {
    return this.tagsService.findBySlug(slug);
  }
}
