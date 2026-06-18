import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PricingType } from '@prisma/client';

export class CreateToolSubmissionDto {
  @ApiProperty()
  name!: string;

  @ApiProperty()
  websiteUrl!: string;

  @ApiPropertyOptional({ nullable: true })
  tagline?: string | null;

  @ApiPropertyOptional({ nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ nullable: true })
  logoUrl?: string | null;

  @ApiPropertyOptional({
    enum: ['free', 'freemium', 'paid', 'unknown'],
    default: 'unknown',
  })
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
  websiteTitle?: string; // Honeypot
}
