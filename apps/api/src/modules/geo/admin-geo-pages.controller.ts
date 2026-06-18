import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../../common/decorators/roles.decorator';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateGeoPageDto } from './dto/create-geo-page.dto';
import { GEO_PAGE_STATUSES, GEO_PAGE_TYPES } from './dto/geo-enums';
import { AdminGeoPageQueryDto } from './dto/geo-page-query.dto';
import {
  GeoPageDetailDto,
  GeoPageListItemDto,
} from './dto/geo-page-response.dto';
import { UpdateGeoPageDto } from './dto/update-geo-page.dto';
import { GeoPagesService } from './geo-pages.service';

@ApiTags('admin-geo-pages')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('editor', 'admin', 'super_admin')
@Controller('admin/geo-pages')
export class AdminGeoPagesController {
  constructor(private readonly geoPagesService: GeoPagesService) {}

  @Get()
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'type', enum: GEO_PAGE_TYPES, required: false })
  @ApiQuery({ name: 'status', enum: GEO_PAGE_STATUSES, required: false })
  @ApiOkResponse({ type: [GeoPageListItemDto] })
  findAdminPages(
    @Query() query: AdminGeoPageQueryDto,
  ): Promise<GeoPageListItemDto[]> {
    return this.geoPagesService.findAdminPages(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: GeoPageDetailDto })
  findAdminById(@Param('id') id: string): Promise<GeoPageDetailDto> {
    return this.geoPagesService.findAdminById(id);
  }

  @Post()
  @ApiCreatedResponse({ type: GeoPageDetailDto })
  create(@Body() dto: CreateGeoPageDto): Promise<GeoPageDetailDto> {
    return this.geoPagesService.create(dto);
  }

  @Patch(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: GeoPageDetailDto })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateGeoPageDto,
  ): Promise<GeoPageDetailDto> {
    return this.geoPagesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: GeoPageDetailDto })
  archive(@Param('id') id: string): Promise<GeoPageDetailDto> {
    return this.geoPagesService.archive(id);
  }
}
