import { ApiPropertyOptional } from '@nestjs/swagger';

import { GEO_PAGE_STATUSES, GEO_PAGE_TYPES } from './geo-enums';
import type { GeoPageStatusDto, GeoPageTypeDto } from './geo-enums';

export class GeoPageQueryDto {
  @ApiPropertyOptional({ enum: GEO_PAGE_TYPES })
  type?: GeoPageTypeDto;

  @ApiPropertyOptional({ default: 1 })
  page?: string;

  @ApiPropertyOptional({ default: 12 })
  limit?: string;
}

export class AdminGeoPageQueryDto extends GeoPageQueryDto {
  @ApiPropertyOptional()
  q?: string;

  @ApiPropertyOptional({ enum: GEO_PAGE_STATUSES })
  status?: GeoPageStatusDto;
}
