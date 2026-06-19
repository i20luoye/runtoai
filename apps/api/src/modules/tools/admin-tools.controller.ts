import {
  Body,
  Controller,
  Get,
  HttpCode,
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

import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import type { CurrentAdminPayload } from '../../common/decorators/current-admin.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateToolDto } from './dto/create-tool.dto';
import { PublishToolDto, PublishToolResponseDto } from './dto/publish-tool.dto';
import {
  UnpublishToolDto,
  UnpublishToolResponseDto,
} from './dto/unpublish-tool.dto';
import { PublishQcReportDto } from './dto/tool-publish-qc.dto';
import { AdminToolQueryDto } from './dto/tool-query.dto';
import { ToolDetailDto, ToolListItemDto } from './dto/tool-response.dto';
import { UpdateToolDto } from './dto/update-tool.dto';
import {
  MarkReviewedDto,
  MarkReviewedResponseDto,
} from './dto/mark-reviewed.dto';
import { ToolsPublishQcService } from './tools-publish-qc.service';
import { ToolsService } from './tools.service';

@ApiTags('admin-tools')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('editor', 'admin', 'super_admin')
@Controller('admin/tools')
export class AdminToolsController {
  constructor(
    private readonly toolsService: ToolsService,
    private readonly toolsPublishQcService: ToolsPublishQcService,
  ) {}

  @Get()
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiOkResponse({ type: [ToolListItemDto] })
  findAdminTools(
    @Query() query: AdminToolQueryDto,
  ): Promise<ToolListItemDto[]> {
    return this.toolsService.findAdminTools(query);
  }

  @Get(':id/publish-qc')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: PublishQcReportDto })
  getPublishQcReport(@Param('id') id: string): Promise<PublishQcReportDto> {
    return this.toolsPublishQcService.getPublishQcReport(id);
  }

  @Post(':id/publish')
  @HttpCode(200)
  @Roles('super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: PublishToolResponseDto })
  publishAdminTool(
    @Param('id') id: string,
    @Body() dto: PublishToolDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<PublishToolResponseDto> {
    return this.toolsService.publishAdminTool(id, dto, admin);
  }

  @Post(':id/unpublish')
  @HttpCode(200)
  @Roles('super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: UnpublishToolResponseDto })
  unpublishAdminTool(
    @Param('id') id: string,
    @Body() dto: UnpublishToolDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<UnpublishToolResponseDto> {
    return this.toolsService.unpublishAdminTool(id, dto, admin);
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: ToolDetailDto })
  findAdminToolById(@Param('id') id: string): Promise<ToolDetailDto> {
    return this.toolsService.findAdminToolById(id);
  }

  @Post()
  @ApiCreatedResponse({ type: ToolDetailDto })
  createAdminTool(@Body() dto: CreateToolDto): Promise<ToolDetailDto> {
    return this.toolsService.createAdminTool(dto);
  }

  @Patch(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: ToolDetailDto })
  updateAdminTool(
    @Param('id') id: string,
    @Body() dto: UpdateToolDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<ToolDetailDto> {
    return this.toolsService.updateAdminTool(id, dto, admin);
  }

  @Post(':id/mark-reviewed')
  @HttpCode(200)
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: MarkReviewedResponseDto })
  markReviewedAdminTool(
    @Param('id') id: string,
    @Body() dto: MarkReviewedDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<MarkReviewedResponseDto> {
    return this.toolsService.markReviewedAdminTool(id, dto, admin);
  }
}
