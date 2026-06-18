import { PartialType } from '@nestjs/swagger';

import { CreateGeoPageDto } from './create-geo-page.dto';

export class UpdateGeoPageDto extends PartialType(CreateGeoPageDto) {}
