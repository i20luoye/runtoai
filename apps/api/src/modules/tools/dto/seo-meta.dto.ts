import { ApiProperty } from '@nestjs/swagger';

export class SeoMetaDto {
  @ApiProperty()
  title!: string;

  @ApiProperty({ required: false, nullable: true })
  description?: string | null;

  @ApiProperty({ type: [String], required: false })
  keywords?: string[];

  @ApiProperty({ required: false, nullable: true })
  canonicalUrl?: string | null;

  @ApiProperty({ required: false, nullable: true })
  ogTitle?: string | null;

  @ApiProperty({ required: false, nullable: true })
  ogDescription?: string | null;

  @ApiProperty({ required: false, nullable: true })
  ogImage?: string | null;
}
