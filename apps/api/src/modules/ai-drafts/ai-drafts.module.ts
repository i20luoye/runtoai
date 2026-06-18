import { Module } from '@nestjs/common';

import { AiDraftsController } from './ai-drafts.controller';
import { AiDraftsService } from './ai-drafts.service';

@Module({
  controllers: [AiDraftsController],
  providers: [AiDraftsService],
  exports: [AiDraftsService],
})
export class AiDraftsModule {}
