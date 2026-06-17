import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import { CategoriesService } from './categories.service';
import { CategoryDetailDto, CategoryDto } from './dto/category.dto';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOkResponse({ type: [CategoryDto] })
  findAll(): Promise<CategoryDto[]> {
    return this.categoriesService.findAll();
  }

  @Get(':slug')
  @ApiParam({ name: 'slug' })
  @ApiOkResponse({ type: CategoryDetailDto })
  findBySlug(@Param('slug') slug: string): Promise<CategoryDetailDto> {
    return this.categoriesService.findBySlug(slug);
  }
}
