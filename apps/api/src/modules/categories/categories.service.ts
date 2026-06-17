import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import { CategoryDto } from './dto/category.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CategoryDto[]> {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        parentId: true,
        sortOrder: true,
        isFeatured: true,
      },
    });
  }

  async create(dto: CreateCategoryDto): Promise<CategoryDto> {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        parentId: dto.parentId,
        sortOrder: dto.sortOrder ?? 0,
        isFeatured: dto.isFeatured ?? false,
      },
      select: this.categorySelect,
    });
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryDto> {
    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        parentId: dto.parentId,
        sortOrder: dto.sortOrder,
        isFeatured: dto.isFeatured,
      },
      select: this.categorySelect,
    });
  }

  private readonly categorySelect = {
    id: true,
    name: true,
    slug: true,
    description: true,
    parentId: true,
    sortOrder: true,
    isFeatured: true,
  } as const;
}
