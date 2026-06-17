import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagDto } from './dto/tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { TagsService } from './tags.service';

@ApiTags('admin-tags')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@Controller('admin/tags')
export class AdminTagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Post()
  @ApiCreatedResponse({ type: TagDto })
  create(@Body() dto: CreateTagDto): Promise<TagDto> {
    return this.tagsService.create(dto);
  }

  @Patch(':id')
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: TagDto })
  update(@Param('id') id: string, @Body() dto: UpdateTagDto): Promise<TagDto> {
    return this.tagsService.update(id, dto);
  }
}
