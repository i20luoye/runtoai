import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';

import { SearchToolListDto } from './dto/search-response.dto';
import { SearchToolQueryDto } from './dto/search-tool-query.dto';
import { TypesenseToolIndexService } from './typesense-tool-index.service';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly indexService: TypesenseToolIndexService) {}

  @Get('tools')
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'pricingType', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiOkResponse({ type: SearchToolListDto })
  searchTools(@Query() query: SearchToolQueryDto): Promise<SearchToolListDto> {
    return this.indexService.search(query);
  }
}
