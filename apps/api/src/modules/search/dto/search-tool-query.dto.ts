import { ApiPropertyOptional } from '@nestjs/swagger';

import { PRICING_TYPES } from '../../tools/dto/tool-enums';
import type { PricingTypeDto } from '../../tools/dto/tool-enums';

export class SearchToolQueryDto {
  @ApiPropertyOptional({ description: 'Keyword query for Typesense.' })
  q?: string;

  @ApiPropertyOptional({ description: 'Filter by category slug.' })
  category?: string;

  @ApiPropertyOptional({ description: 'Filter by tag slug.' })
  tag?: string;

  @ApiPropertyOptional({ enum: PRICING_TYPES })
  pricingType?: PricingTypeDto;

  @ApiPropertyOptional({ default: 1 })
  page?: string;

  @ApiPropertyOptional({ default: 12 })
  limit?: string;
}
