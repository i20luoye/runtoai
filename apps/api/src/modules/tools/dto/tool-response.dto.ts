import { ApiProperty } from '@nestjs/swagger';

import { CategoryDto } from '../../categories/dto/category.dto';
import { TagDto } from '../../tags/dto/tag.dto';
import { PRICING_TYPES, TOOL_STATUSES } from './tool-enums';
import type { PricingTypeDto, ToolStatusDto } from './tool-enums';
import { ToolContentDto } from './tool-content.dto';
import { ToolFaqDto } from './tool-faq.dto';
import { SeoMetaDto } from './seo-meta.dto';

export class ToolListItemDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty({ required: false, nullable: true })
  tagline!: string | null;

  @ApiProperty({ required: false, nullable: true })
  description!: string | null;

  @ApiProperty()
  websiteUrl!: string;

  @ApiProperty({ required: false, nullable: true })
  logoUrl!: string | null;

  @ApiProperty({ enum: TOOL_STATUSES })
  status!: ToolStatusDto;

  @ApiProperty({ enum: PRICING_TYPES })
  pricingType!: PricingTypeDto;

  @ApiProperty()
  isFeatured!: boolean;

  @ApiProperty()
  reviewRequired!: boolean;

  @ApiProperty({ required: false, nullable: true })
  lastEditedAfterPublishAt!: Date | null;

  @ApiProperty({ required: false, nullable: true })
  lastReviewedAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiProperty({ type: [CategoryDto] })
  categories!: CategoryDto[];

  @ApiProperty({ type: [TagDto] })
  tags!: TagDto[];
}

export class ToolDetailDto extends ToolListItemDto {
  @ApiProperty({ type: ToolContentDto, required: false, nullable: true })
  content!: ToolContentDto | null;

  @ApiProperty({ type: [ToolFaqDto] })
  faqs!: ToolFaqDto[];

  @ApiProperty({ type: SeoMetaDto, required: false, nullable: true })
  seoMeta!: SeoMetaDto | null;
}

export class PaginatedToolListDto {
  @ApiProperty({ type: [ToolListItemDto] })
  items!: ToolListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  totalPages!: number;
}
