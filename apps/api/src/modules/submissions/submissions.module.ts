import { Module } from '@nestjs/common';

import { PrismaModule } from '../../database/prisma.module';
import { ToolsModule } from '../tools/tools.module';
import { AdminSubmissionsController } from './admin-submissions.controller';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';

@Module({
  imports: [PrismaModule, ToolsModule],
  controllers: [SubmissionsController, AdminSubmissionsController],
  providers: [SubmissionsService],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}
