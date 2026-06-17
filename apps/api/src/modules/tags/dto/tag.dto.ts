import { ApiProperty } from '@nestjs/swagger';

export class TagDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty({ required: false, nullable: true })
  description!: string | null;

  @ApiProperty()
  sortOrder!: number;
}

export class TagSeoMetaDto {
  @ApiProperty()
  title!: string;

  @ApiProperty({ required: false, nullable: true })
  description!: string | null;
}

export class TagDetailDto extends TagDto {
  @ApiProperty({ type: TagSeoMetaDto, required: false, nullable: true })
  seoMeta!: TagSeoMetaDto | null;
}
