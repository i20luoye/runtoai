import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAiDraftDto {
  @ApiPropertyOptional({ nullable: true })
  humanManualEditLevel?: string | null;

  @ApiPropertyOptional({ nullable: true })
  draftReadiness?: string | null;

  @ApiPropertyOptional({ nullable: true })
  fieldReviews?: unknown;

  @ApiPropertyOptional({ nullable: true })
  reviewNotes?: string | null;
}
