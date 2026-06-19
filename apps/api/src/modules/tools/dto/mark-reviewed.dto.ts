import { ApiProperty } from '@nestjs/swagger';

export class MarkReviewedDto {
  @ApiProperty({
    description: 'Must be true to confirm manual review.',
    example: true,
  })
  confirm!: boolean;

  @ApiProperty({
    description: 'Review notes explaining the audit result.',
  })
  reviewNotes!: string;
}

export class MarkReviewedResponseDto {
  @ApiProperty()
  toolId!: string;

  @ApiProperty({ enum: ['published'] })
  status!: 'published';

  @ApiProperty()
  reviewRequired!: boolean;

  @ApiProperty()
  lastReviewedAt!: string;
}
