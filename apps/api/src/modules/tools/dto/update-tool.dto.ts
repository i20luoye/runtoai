import { ApiPropertyOptional } from '@nestjs/swagger';

import { PRICING_TYPES, TOOL_STATUSES } from './tool-enums';
import type { PricingTypeDto, ToolStatusDto } from './tool-enums';
import { SeoMetaDto } from './seo-meta.dto';
import { ToolContentDto } from './tool-content.dto';
import { ToolFaqDto } from './tool-faq.dto';

export class UpdateToolDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  slug?: string;

  @ApiPropertyOptional({ nullable: true })
  tagline?: string | null;

  @ApiPropertyOptional({ nullable: true })
  description?: string | null;

  @ApiPropertyOptional()
  websiteUrl?: string;

  @ApiPropertyOptional({ nullable: true })
  logoUrl?: string | null;

  @ApiPropertyOptional({ enum: TOOL_STATUSES })
  status?: ToolStatusDto;

  @ApiPropertyOptional({ enum: PRICING_TYPES })
  pricingType?: PricingTypeDto;

  @ApiPropertyOptional({ type: [String] })
  categoryIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  tagIds?: string[];

  @ApiPropertyOptional({ type: ToolContentDto })
  content?: ToolContentDto;

  @ApiPropertyOptional({ type: [ToolFaqDto] })
  faqs?: ToolFaqDto[];

  @ApiPropertyOptional({ type: SeoMetaDto })
  seoMeta?: SeoMetaDto;
}
