import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagDetailDto, TagDto } from './dto/tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<TagDto[]> {
    return this.prisma.tag.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        sortOrder: true,
      },
    });
  }

  async findBySlug(slug: string): Promise<TagDetailDto> {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
      select: {
        ...this.tagSelect,
        isActive: true,
        seoMeta: {
          select: {
            title: true,
            description: true,
          },
        },
      },
    });

    if (!tag || !tag.isActive) {
      throw new NotFoundException('Tag not found');
    }

    return {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      description: tag.description,
      sortOrder: tag.sortOrder,
      seoMeta: tag.seoMeta,
    };
  }

  async create(dto: CreateTagDto): Promise<TagDto> {
    return this.prisma.tag.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
      select: this.tagSelect,
    });
  }

  async update(id: string, dto: UpdateTagDto): Promise<TagDto> {
    return this.prisma.tag.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        sortOrder: dto.sortOrder,
      },
      select: this.tagSelect,
    });
  }

  private readonly tagSelect = {
    id: true,
    name: true,
    slug: true,
    description: true,
    sortOrder: true,
  } as const;
}
