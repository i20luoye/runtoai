import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { GEO_PAGE_STATUSES, GEO_PAGE_TYPES } from './geo-enums';
import type { GeoPageStatusDto, GeoPageTypeDto } from './geo-enums';
import { GeoPageFaqDto } from './geo-page-faq.dto';
import { GeoPageToolInputDto } from './geo-page-tool.dto';

export class CreateGeoPageDto {
  @ApiProperty()
  title!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty({ enum: GEO_PAGE_TYPES })
  type!: GeoPageTypeDto;

  @ApiProperty()
  summary!: string;

  @ApiProperty()
  answerSnippet!: string;

  @ApiProperty()
  content!: string;

  @ApiPropertyOptional({ enum: GEO_PAGE_STATUSES, default: 'draft' })
  status?: GeoPageStatusDto;

  @ApiPropertyOptional({ nullable: true })
  seoTitle?: string | null;

  @ApiPropertyOptional({ nullable: true })
  seoDescription?: string | null;

  @ApiPropertyOptional({ nullable: true })
  canonicalUrl?: string | null;

  @ApiPropertyOptional({ default: 0 })
  sortOrder?: number;

  @ApiPropertyOptional({ type: [GeoPageFaqDto] })
  faqs?: GeoPageFaqDto[];

  @ApiPropertyOptional({ type: [GeoPageToolInputDto] })
  tools?: GeoPageToolInputDto[];
}
