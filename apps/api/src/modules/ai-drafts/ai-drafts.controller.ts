import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import type { CurrentAdminPayload } from '../../common/decorators/current-admin.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AiDraftsService } from './ai-drafts.service';
import { AI_DRAFT_STATUSES, type AiDraftStatus } from './dto/ai-draft-enums';
import {
  AiDraftDetailDto,
  PaginatedAiDraftListDto,
} from './dto/ai-draft-response.dto';
import { AdminAiDraftQueryDto } from './dto/list-ai-drafts.dto';
import { TransitionAiDraftDto } from './dto/transition-ai-draft.dto';
import { UpdateAiDraftDto } from './dto/update-ai-draft.dto';
import {
  ApproveAiDraftDto,
  ApproveAiDraftResponseDto,
} from './dto/approve-ai-draft.dto';

@ApiTags('admin-ai-drafts')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('editor', 'admin', 'super_admin')
@Controller('admin/ai-drafts')
export class AiDraftsController {
  constructor(private readonly aiDraftsService: AiDraftsService) {}

  @Get()
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'status', enum: AI_DRAFT_STATUSES, required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiOkResponse({ type: PaginatedAiDraftListDto })
  findAdminDrafts(
    @Query() query: AdminAiDraftQueryDto,
  ): Promise<PaginatedAiDraftListDto> {
    return this.aiDraftsService.findAdminDrafts(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  findAdminDraftById(@Param('id') id: string): Promise<AiDraftDetailDto> {
    return this.aiDraftsService.findAdminDraftById(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  updateDraft(
    @Param('id') id: string,
    @Body() dto: UpdateAiDraftDto,
  ): Promise<AiDraftDetailDto> {
    return this.aiDraftsService.updateDraft(id, dto);
  }

  @Post(':id/start-review')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  startReview(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'in_review', dto, admin);
  }

  @Post(':id/needs-rewrite')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  needsRewrite(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'needs_rewrite', dto, admin);
  }

  @Post(':id/reject')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  reject(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'rejected', dto, admin);
  }

  @Post(':id/mark-duplicate')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  markDuplicate(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'duplicate', dto, admin);
  }

  @Post(':id/block-risk')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  blockRisk(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'blocked_risk', dto, admin);
  }

  @Post(':id/return-to-pending')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: AiDraftDetailDto })
  returnToPending(
    @Param('id') id: string,
    @Body() dto: TransitionAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<AiDraftDetailDto> {
    return this.transition(id, 'pending_review', dto, admin);
  }

  @Post(':id/approve-as-tool-draft')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: ApproveAiDraftResponseDto })
  approveAsToolDraft(
    @Param('id') id: string,
    @Body() dto: ApproveAiDraftDto,
    @CurrentAdmin() admin: CurrentAdminPayload,
  ): Promise<ApproveAiDraftResponseDto> {
    return this.aiDraftsService.approveAsToolDraft(id, dto, admin.id);
  }

  private transition(
    id: string,
    status: AiDraftStatus,
    dto: TransitionAiDraftDto,
    admin: CurrentAdminPayload,
  ) {
    return this.aiDraftsService.transitionDraft(id, status, {
      adminId: admin.id,
      reviewNotes: dto.reviewNotes,
    });
  }
}
