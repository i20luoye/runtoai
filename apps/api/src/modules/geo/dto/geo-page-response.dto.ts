import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { GEO_PAGE_STATUSES, GEO_PAGE_TYPES } from './geo-enums';
import type { GeoPageStatusDto, GeoPageTypeDto } from './geo-enums';
import { GeoPageFaqDto } from './geo-page-faq.dto';
import { GeoPageToolDto } from './geo-page-tool.dto';

export class GeoPageListItemDto {
  @ApiProperty()
  id!: string;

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

  @ApiProperty({ enum: GEO_PAGE_STATUSES })
  status!: GeoPageStatusDto;

  @ApiPropertyOptional({ nullable: true })
  seoTitle!: string | null;

  @ApiPropertyOptional({ nullable: true })
  seoDescription!: string | null;

  @ApiPropertyOptional({ nullable: true })
  canonicalUrl!: string | null;

  @ApiProperty()
  sortOrder!: number;

  @ApiPropertyOptional({ nullable: true })
  publishedAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiProperty()
  toolCount!: number;

  @ApiProperty()
  faqCount!: number;
}

export class GeoPageDetailDto extends GeoPageListItemDto {
  @ApiProperty()
  content!: string;

  @ApiProperty({ type: [GeoPageToolDto] })
  tools!: GeoPageToolDto[];

  @ApiProperty({ type: [GeoPageFaqDto] })
  faqs!: GeoPageFaqDto[];
}

export class PaginatedGeoPageListDto {
  @ApiProperty({ type: [GeoPageListItemDto] })
  items!: GeoPageListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;
}
