import { ApiProperty } from '@nestjs/swagger';

import { ToolListItemDto } from '../../tools/dto/tool-response.dto';

export class SearchToolListDto {
  @ApiProperty({ type: [ToolListItemDto] })
  items!: ToolListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;
}

export class SearchStatusResponseDto {
  @ApiProperty()
  connected!: boolean;

  @ApiProperty()
  toolsCollectionExists!: boolean;

  @ApiProperty()
  documentCount!: number;

  @ApiProperty({ required: false, nullable: true })
  error!: string | null;
}

export class SearchReindexResponseDto {
  @ApiProperty()
  syncedCount!: number;
}

export class SearchSyncToolResponseDto {
  @ApiProperty()
  synced!: boolean;
}

export class SearchDeleteToolResponseDto {
  @ApiProperty()
  deleted!: boolean;
}
