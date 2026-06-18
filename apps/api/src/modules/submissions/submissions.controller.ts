import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';

import { CreateToolSubmissionDto } from './dto/create-tool-submission.dto';
import { SubmissionDetailDto } from './dto/submission-response.dto';
import { SubmissionsService } from './submissions.service';

@ApiTags('submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @ApiCreatedResponse({ type: SubmissionDetailDto })
  async create(
    @Body() dto: CreateToolSubmissionDto,
  ): Promise<SubmissionDetailDto> {
    return this.submissionsService.create(dto);
  }
}
