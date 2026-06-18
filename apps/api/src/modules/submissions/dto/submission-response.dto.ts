import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PricingType, ToolSubmissionStatus } from '@prisma/client';
import { CategoryDto } from '../../categories/dto/category.dto';

export class SubmissionListItemDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  websiteUrl!: string;

  @ApiProperty({
    enum: [
      'pending',
      'reviewing',
      'approved',
      'rejected',
      'converted',
      'archived',
    ],
  })
  status!: ToolSubmissionStatus;

  @ApiPropertyOptional({ nullable: true })
  submitterEmail!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiPropertyOptional({ nullable: true })
  categoryName?: string | null;
}

export class SubmissionDetailDto extends SubmissionListItemDto {
  @ApiPropertyOptional({ nullable: true })
  slug!: string | null;

  @ApiPropertyOptional({ nullable: true })
  logoUrl!: string | null;

  @ApiPropertyOptional({ nullable: true })
  tagline!: string | null;

  @ApiPropertyOptional({ nullable: true })
  description!: string | null;

  @ApiPropertyOptional({
    enum: ['free', 'freemium', 'paid', 'unknown'],
    nullable: true,
  })
  pricingType!: PricingType | null;

  @ApiPropertyOptional({ nullable: true })
  categoryId!: string | null;

  @ApiProperty({ type: [String] })
  tagIds!: string[];

  @ApiPropertyOptional({ nullable: true })
  submitterName!: string | null;

  @ApiPropertyOptional({ nullable: true })
  submitterNote!: string | null;

  @ApiPropertyOptional({ nullable: true })
  adminNote!: string | null;

  @ApiPropertyOptional({ nullable: true })
  convertedToolId!: string | null;

  @ApiPropertyOptional({ nullable: true })
  convertedAt!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  reviewedAt!: Date | null;

  @ApiPropertyOptional({ type: CategoryDto, nullable: true })
  category?: CategoryDto | null;
}

export class PaginatedSubmissionListDto {
  @ApiProperty({ type: [SubmissionListItemDto] })
  items!: SubmissionListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  totalPages!: number;
}
