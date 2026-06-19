import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PublishToolDto {
  @ApiProperty({
    description: 'Must be true to confirm manual publish.',
    example: true,
  })
  confirm!: boolean;

  @ApiPropertyOptional({
    description:
      'Required when publish QC returns warnings. Used as human review notes.',
  })
  reviewNotes?: string;
}

export class PublishToolResponseDto {
  @ApiProperty()
  toolId!: string;

  @ApiProperty({ enum: ['draft'] })
  oldStatus!: 'draft';

  @ApiProperty({ enum: ['published'] })
  newStatus!: 'published';

  @ApiProperty()
  publishedAt!: string;

  @ApiProperty({ enum: ['synced', 'failed'] })
  searchSyncStatus!: 'synced' | 'failed';

  @ApiPropertyOptional()
  searchSyncError?: string;
}
