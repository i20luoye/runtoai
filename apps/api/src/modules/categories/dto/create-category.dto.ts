import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiPropertyOptional({ nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ nullable: true })
  parentId?: string | null;

  @ApiPropertyOptional({ default: 0 })
  sortOrder?: number;

  @ApiPropertyOptional({ default: false })
  isFeatured?: boolean;
}
