import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { AI_DRAFT_STATUSES, type AiDraftStatus } from './ai-draft-enums';

export class AiDraftListItemDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional({ nullable: true })
  sourceName!: string | null;

  @ApiPropertyOptional({ nullable: true })
  sourceUrl!: string | null;

  @ApiProperty({ enum: AI_DRAFT_STATUSES })
  status!: AiDraftStatus;

  @ApiPropertyOptional({ nullable: true })
  aiConfidenceScore!: number | null;

  @ApiPropertyOptional({ nullable: true })
  aiManualEditLevel!: string | null;

  @ApiPropertyOptional({ nullable: true })
  draftReadiness!: string | null;

  @ApiPropertyOptional({ nullable: true })
  riskFlags!: unknown;

  @ApiPropertyOptional({ nullable: true })
  uncertainFields!: unknown;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiPropertyOptional({ nullable: true })
  reviewedAt!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  approvedToolId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  approvedById!: string | null;

  @ApiPropertyOptional({ nullable: true })
  approvedAt!: Date | null;
}

export class AiDraftDetailDto extends AiDraftListItemDto {
  @ApiProperty()
  sourceType!: string;

  @ApiPropertyOptional({ nullable: true })
  aiProvider!: string | null;

  @ApiPropertyOptional({ nullable: true })
  aiModel!: string | null;

  @ApiPropertyOptional({ nullable: true })
  promptVersion!: string | null;

  @ApiPropertyOptional({ nullable: true })
  humanManualEditLevel!: string | null;

  @ApiProperty()
  aiResult!: unknown;

  @ApiPropertyOptional({ nullable: true })
  fieldReviews!: unknown;

  @ApiProperty()
  lowInfoMode!: boolean;

  @ApiPropertyOptional({ nullable: true })
  lowInfoReasons!: unknown;

  @ApiPropertyOptional({ nullable: true })
  reviewNotes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  reviewedById!: string | null;
}

export class PaginatedAiDraftListDto {
  @ApiProperty({ type: [AiDraftListItemDto] })
  items!: AiDraftListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  totalPages!: number;
}
