import { Module } from '@nestjs/common';

import { SearchModule } from '../search/search.module';
import { AdminToolsController } from './admin-tools.controller';
import { ToolsController } from './tools.controller';
import { ToolsPublishQcService } from './tools-publish-qc.service';
import { ToolsService } from './tools.service';

@Module({
  imports: [SearchModule],
  controllers: [ToolsController, AdminToolsController],
  providers: [ToolsService, ToolsPublishQcService],
  exports: [ToolsService],
})
export class ToolsModule {}
