import { ApiProperty } from '@nestjs/swagger';

export class ToolFaqDto {
  @ApiProperty({ required: false })
  id?: string;

  @ApiProperty()
  question!: string;

  @ApiProperty()
  answer!: string;

  @ApiProperty({ required: false, default: 0 })
  sortOrder?: number;
}
