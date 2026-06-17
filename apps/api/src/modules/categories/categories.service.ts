import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import { CategoryDetailDto, CategoryDto } from './dto/category.dto';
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

  async findBySlug(slug: string): Promise<CategoryDetailDto> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      select: {
        ...this.categorySelect,
        isActive: true,
        seoMeta: {
          select: {
            title: true,
            description: true,
          },
        },
      },
    });

    if (!category || !category.isActive) {
      throw new NotFoundException('Category not found');
    }

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentId: category.parentId,
      sortOrder: category.sortOrder,
      isFeatured: category.isFeatured,
      seoMeta: category.seoMeta,
    };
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
