import { ApiPropertyOptional } from '@nestjs/swagger';

import { PRICING_TYPES, TOOL_STATUSES } from './tool-enums';
import type { PricingTypeDto, ToolStatusDto } from './tool-enums';

export class ToolQueryDto {
  @ApiPropertyOptional({
    description: 'Keyword search by name, slug, description, or website.',
  })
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
  pageSize?: string;
}

export class AdminToolQueryDto extends ToolQueryDto {
  @ApiPropertyOptional({ enum: TOOL_STATUSES })
  status?: ToolStatusDto;
}
