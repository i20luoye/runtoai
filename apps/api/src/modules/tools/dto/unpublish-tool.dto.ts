import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UnpublishToolDto {
  @ApiProperty({
    description: 'Must be true to confirm manual unpublish.',
    example: true,
  })
  confirm!: boolean;

  @ApiProperty({
    description:
      'Required. Used as human review notes explaining why the tool is being unpublished.',
  })
  reviewNotes!: string;
}

export class UnpublishToolResponseDto {
  @ApiProperty()
  toolId!: string;

  @ApiProperty({ enum: ['published'] })
  oldStatus!: 'published';

  @ApiProperty({ enum: ['archived'] })
  newStatus!: 'archived';

  @ApiProperty()
  unpublishedAt!: string;

  @ApiProperty({ enum: ['synced', 'failed'] })
  searchSyncStatus!: 'synced' | 'failed';

  @ApiPropertyOptional()
  searchSyncError?: string;
}
