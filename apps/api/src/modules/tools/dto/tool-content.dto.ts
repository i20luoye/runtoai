import { ApiProperty } from '@nestjs/swagger';

export class ToolContentDto {
  @ApiProperty({ required: false, nullable: true })
  overview?: string | null;

  @ApiProperty({ type: [String], required: false })
  features?: string[];

  @ApiProperty({ type: [String], required: false })
  useCases?: string[];

  @ApiProperty({ type: [String], required: false })
  pros?: string[];

  @ApiProperty({ type: [String], required: false })
  cons?: string[];

  @ApiProperty({ required: false, nullable: true })
  pricingSummary?: string | null;
}
