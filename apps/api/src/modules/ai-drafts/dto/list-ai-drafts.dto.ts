import { ApiPropertyOptional } from '@nestjs/swagger';

import { AI_DRAFT_STATUSES, type AiDraftStatus } from './ai-draft-enums';

export class AdminAiDraftQueryDto {
  @ApiPropertyOptional()
  q?: string;

  @ApiPropertyOptional({ enum: AI_DRAFT_STATUSES })
  status?: AiDraftStatus;

  @ApiPropertyOptional({ default: 1 })
  page?: string;

  @ApiPropertyOptional({ default: 10 })
  pageSize?: string;
}
