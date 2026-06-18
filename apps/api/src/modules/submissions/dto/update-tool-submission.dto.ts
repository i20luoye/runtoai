import { ApiPropertyOptional } from '@nestjs/swagger';
import { PricingType, ToolSubmissionStatus } from '@prisma/client';

export class UpdateToolSubmissionDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional({ nullable: true })
  slug?: string | null;

  @ApiPropertyOptional()
  websiteUrl?: string;

  @ApiPropertyOptional({ nullable: true })
  logoUrl?: string | null;

  @ApiPropertyOptional({ nullable: true })
  tagline?: string | null;

  @ApiPropertyOptional({ nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ enum: ['free', 'freemium', 'paid', 'unknown'] })
  pricingType?: PricingType;

  @ApiPropertyOptional({ nullable: true })
  categoryId?: string | null;

  @ApiPropertyOptional({ type: [String] })
  tagIds?: string[];

  @ApiPropertyOptional({ nullable: true })
  submitterName?: string | null;

  @ApiPropertyOptional({ nullable: true })
  submitterEmail?: string | null;

  @ApiPropertyOptional({ nullable: true })
  submitterNote?: string | null;

  @ApiPropertyOptional({ nullable: true })
  adminNote?: string | null;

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
}
