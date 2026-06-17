import { ApiProperty } from '@nestjs/swagger';

export class AdminProfileDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ required: false, nullable: true })
  name!: string | null;

  @ApiProperty()
  role!: string;
}

export class AdminLoginResponseDto {
  @ApiProperty()
  token!: string;

  @ApiProperty({ type: AdminProfileDto })
  admin!: AdminProfileDto;
}
