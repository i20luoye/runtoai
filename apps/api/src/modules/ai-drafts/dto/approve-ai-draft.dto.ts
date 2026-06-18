import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveAiDraftDto {
  @ApiPropertyOptional()
  categoryId?: string;

  @ApiPropertyOptional({ type: [String] })
  tagIds?: string[];

  @ApiPropertyOptional({ enum: ['free', 'freemium', 'paid', 'unknown'] })
  confirmedPricingType?: 'free' | 'freemium' | 'paid' | 'unknown';

  @ApiPropertyOptional({ type: [String] })
  confirmedFaqIds?: string[];

  @ApiPropertyOptional()
  reviewNotes?: string;
}

export class ApproveAiDraftResponseDto {
  @ApiProperty()
  toolId!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;
}
