import { Module } from '@nestjs/common';

import { SearchModule } from '../search/search.module';
import { AdminToolsController } from './admin-tools.controller';
import { ToolsController } from './tools.controller';
import { ToolsService } from './tools.service';

@Module({
  imports: [SearchModule],
  controllers: [ToolsController, AdminToolsController],
  providers: [ToolsService],
  exports: [ToolsService],
})
export class ToolsModule {}
