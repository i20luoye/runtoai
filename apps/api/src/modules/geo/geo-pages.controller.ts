import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

import { GEO_PAGE_TYPES } from './dto/geo-enums';
import { GeoPageQueryDto } from './dto/geo-page-query.dto';
import {
  GeoPageDetailDto,
  PaginatedGeoPageListDto,
} from './dto/geo-page-response.dto';
import { GeoPagesService } from './geo-pages.service';

@ApiTags('geo-pages')
@Controller('geo-pages')
export class GeoPagesController {
  constructor(private readonly geoPagesService: GeoPagesService) {}

  @Get()
  @ApiQuery({ name: 'type', enum: GEO_PAGE_TYPES, required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiOkResponse({ type: PaginatedGeoPageListDto })
  findPublishedPages(
    @Query() query: GeoPageQueryDto,
  ): Promise<PaginatedGeoPageListDto> {
    return this.geoPagesService.findPublishedPages(query);
  }

  @Get(':slug')
  @ApiParam({ name: 'slug' })
  @ApiOkResponse({ type: GeoPageDetailDto })
  findPublishedBySlug(@Param('slug') slug: string): Promise<GeoPageDetailDto> {
    return this.geoPagesService.findPublishedBySlug(slug);
  }
}
