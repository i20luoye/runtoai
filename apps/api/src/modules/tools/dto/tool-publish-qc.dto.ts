import { ApiProperty } from '@nestjs/swagger';

export const PUBLISH_QC_SEVERITIES = ['blocker', 'warning', 'pass'] as const;

export type PublishQcSeverity = (typeof PUBLISH_QC_SEVERITIES)[number];

export class PublishQcItemDto {
  @ApiProperty()
  key!: string;

  @ApiProperty()
  label!: string;

  @ApiProperty({ enum: PUBLISH_QC_SEVERITIES })
  severity!: PublishQcSeverity;

  @ApiProperty()
  message!: string;

  @ApiProperty({ required: false })
  field?: string;
}

export class PublishQcReportDto {
  @ApiProperty()
  toolId!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  canPublish!: boolean;

  @ApiProperty()
  blockerCount!: number;

  @ApiProperty()
  warningCount!: number;

  @ApiProperty()
  passCount!: number;

  @ApiProperty({ type: [PublishQcItemDto] })
  blockers!: PublishQcItemDto[];

  @ApiProperty({ type: [PublishQcItemDto] })
  warnings!: PublishQcItemDto[];

  @ApiProperty({ type: [PublishQcItemDto] })
  passed!: PublishQcItemDto[];
}
