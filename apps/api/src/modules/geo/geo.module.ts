import { Module } from '@nestjs/common';

import { PrismaModule } from '../../database/prisma.module';
import { AdminGeoPagesController } from './admin-geo-pages.controller';
import { GeoPagesController } from './geo-pages.controller';
import { GeoPagesService } from './geo-pages.service';

@Module({
  imports: [PrismaModule],
  controllers: [GeoPagesController, AdminGeoPagesController],
  providers: [GeoPagesService],
})
export class GeoModule {}
