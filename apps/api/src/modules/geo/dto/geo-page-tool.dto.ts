import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ToolListItemDto } from '../../tools/dto/tool-response.dto';

export class GeoPageToolInputDto {
  @ApiProperty()
  toolId!: string;

  @ApiPropertyOptional({ nullable: true })
  reason?: string | null;

  @ApiPropertyOptional({ default: 0 })
  sortOrder?: number;

  @ApiPropertyOptional({ default: false })
  isRecommended?: boolean;
}

export class GeoPageToolDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ nullable: true })
  reason!: string | null;

  @ApiProperty()
  sortOrder!: number;

  @ApiProperty()
  isRecommended!: boolean;

  @ApiProperty({ type: ToolListItemDto })
  tool!: ToolListItemDto;
}
