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
import { SUBMISSION_STATUSES } from './dto/submission-enums';
import { AdminSubmissionQueryDto } from './dto/submission-query.dto';
import {
  PaginatedSubmissionListDto,
  SubmissionDetailDto,
} from './dto/submission-response.dto';
import { UpdateToolSubmissionDto } from './dto/update-tool-submission.dto';
import { SubmissionsService } from './submissions.service';

@ApiTags('admin-submissions')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('editor', 'admin', 'super_admin')
@Controller('admin/submissions')
export class AdminSubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Get()
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'status', enum: SUBMISSION_STATUSES, required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiOkResponse({ type: PaginatedSubmissionListDto })
  async findAdminSubmissions(
    @Query() query: AdminSubmissionQueryDto,
  ): Promise<PaginatedSubmissionListDto> {
    return this.submissionsService.findAdminSubmissions(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: SubmissionDetailDto })
  async findAdminById(@Param('id') id: string): Promise<SubmissionDetailDto> {
    return this.submissionsService.findAdminById(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: SubmissionDetailDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateToolSubmissionDto,
  ): Promise<SubmissionDetailDto> {
    return this.submissionsService.update(id, dto);
  }

  @Post(':id/convert-to-tool')
  @ApiParam({ name: 'id' })
  @ApiCreatedResponse({ description: 'Converts submission into a Tool draft' })
  async convertToTool(@Param('id') id: string): Promise<any> {
    return this.submissionsService.convertToTool(id);
  }

  @Delete(':id')
  @Roles('admin', 'super_admin')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: SubmissionDetailDto })
  async archive(@Param('id') id: string): Promise<SubmissionDetailDto> {
    return this.submissionsService.archive(id);
  }
}
