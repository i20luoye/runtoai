import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GeoPageFaqDto {
  @ApiPropertyOptional()
  id?: string;

  @ApiProperty()
  question!: string;

  @ApiProperty()
  answer!: string;

  @ApiPropertyOptional({ default: 0 })
  sortOrder?: number;
}
