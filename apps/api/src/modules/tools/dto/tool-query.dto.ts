import { ApiPropertyOptional } from '@nestjs/swagger';

import { TOOL_STATUSES } from './tool-enums';
import type { ToolStatusDto } from './tool-enums';

export class ToolQueryDto {
  @ApiPropertyOptional({ description: 'Filter by category slug.' })
  category?: string;

  @ApiPropertyOptional({ description: 'Filter by tag slug.' })
  tag?: string;
}

export class AdminToolQueryDto extends ToolQueryDto {
  @ApiPropertyOptional({ enum: TOOL_STATUSES })
  status?: ToolStatusDto;
}
