import { Module } from '@nestjs/common';

import { AdminSearchController } from './admin-search.controller';
import { SearchController } from './search.controller';
import { SearchSyncService } from './search-sync.service';
import { TypesenseToolIndexService } from './typesense-tool-index.service';

@Module({
  controllers: [SearchController, AdminSearchController],
  providers: [TypesenseToolIndexService, SearchSyncService],
  exports: [SearchSyncService],
})
export class SearchModule {}
