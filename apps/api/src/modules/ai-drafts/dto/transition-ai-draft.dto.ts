import { ApiPropertyOptional } from '@nestjs/swagger';

export class TransitionAiDraftDto {
  @ApiPropertyOptional({ nullable: true })
  reviewNotes?: string | null;
}
