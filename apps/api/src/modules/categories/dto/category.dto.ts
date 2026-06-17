import { ApiProperty } from '@nestjs/swagger';

export class CategoryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty({ required: false, nullable: true })
  description!: string | null;

  @ApiProperty({ required: false, nullable: true })
  parentId!: string | null;

  @ApiProperty()
  sortOrder!: number;

  @ApiProperty()
  isFeatured!: boolean;
}

export class CategorySeoMetaDto {
  @ApiProperty()
  title!: string;

  @ApiProperty({ required: false, nullable: true })
  description!: string | null;
}

export class CategoryDetailDto extends CategoryDto {
  @ApiProperty({ type: CategorySeoMetaDto, required: false, nullable: true })
  seoMeta!: CategorySeoMetaDto | null;
}
