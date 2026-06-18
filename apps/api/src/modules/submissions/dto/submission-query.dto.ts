import { ApiPropertyOptional } from '@nestjs/swagger';
import { ToolSubmissionStatus } from '@prisma/client';

export class AdminSubmissionQueryDto {
  @ApiPropertyOptional()
  q?: string;

  @ApiPropertyOptional({
    enum: [
      'pending',
      'reviewing',
      'approved',
      'rejected',
      'converted',
      'archived',
    ],
  })
  status?: ToolSubmissionStatus;

  @ApiPropertyOptional({ default: 1 })
  page?: string;

  @ApiPropertyOptional({ default: 10 })
  pageSize?: string;
}
