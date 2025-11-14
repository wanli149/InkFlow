import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Category } from './entities/category.entity';
import { CreateCategoryInput } from './dto/create-category.input';
import { UpdateCategoryInput } from './dto/update-category.input';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Category[]> {
    const categories = await (this.prisma as any).category.findMany({
      include: {
        parent: true,
        children: true,
      },
      orderBy: { order: 'asc' },
    });

    return categories.map((cat: any) => this.mapToEntity(cat));
  }

  async findById(id: string): Promise<Category | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
      },
    });

    if (!category) {
      return null;
    }

    return this.mapToEntity(category);
  }

  async findBySlug(slug: string): Promise<Category | null> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        parent: true,
        children: true,
      },
    });

    if (!category) {
      return null;
    }

    return this.mapToEntity(category);
  }

  async create(input: CreateCategoryInput): Promise<Category> {
    // 检查 slug 是否已存在
    const existingCategory = await this.prisma.category.findUnique({
      where: { slug: input.slug },
    });

    if (existingCategory) {
      throw new ConflictException(`Slug "${input.slug}" 已被使用`);
    }

    // 验证父分类是否存在
    if (input.parentId) {
      const parent = await this.prisma.category.findUnique({
        where: { id: input.parentId },
      });

      if (!parent) {
        throw new NotFoundException(`父分类 ${input.parentId} 不存在`);
      }
    }

    const category = await this.prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || undefined,
        parentId: input.parentId || undefined,
        order: input.order || 0,
      },
      include: {
        parent: true,
        children: true,
      },
    });

    return this.mapToEntity(category);
  }

  async update(input: UpdateCategoryInput): Promise<Category> {
    const existingCategory = await this.prisma.category.findUnique({
      where: { id: input.id },
    });

    if (!existingCategory) {
      throw new NotFoundException(`分类 ${input.id} 不存在`);
    }

    // 如果更新 slug，检查是否已被使用
    if (input.slug && input.slug !== existingCategory.slug) {
      const slugExists = await this.prisma.category.findUnique({
        where: { slug: input.slug },
      });

      if (slugExists) {
        throw new ConflictException(`Slug "${input.slug}" 已被使用`);
      }
    }

    // 验证父分类
    if (input.parentId) {
      // 不能将分类设置为自己的子分类
      if (input.parentId === input.id) {
        throw new ConflictException('分类不能是自己的父分类');
      }

      const parent = await this.prisma.category.findUnique({
        where: { id: input.parentId },
      });

      if (!parent) {
        throw new NotFoundException(`父分类 ${input.parentId} 不存在`);
      }
    }

    const category = await this.prisma.category.update({
      where: { id: input.id },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.slug && { slug: input.slug }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.parentId !== undefined && { parentId: input.parentId }),
        ...(input.order !== undefined && { order: input.order }),
      },
      include: {
        parent: true,
        children: true,
      },
    });

    return this.mapToEntity(category);
  }

  async delete(id: string): Promise<boolean> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        posts: true,
      },
    });

    if (!category) {
      throw new NotFoundException(`分类 ${id} 不存在`);
    }

    // 检查是否有子分类
    if (category.children.length > 0) {
      throw new ConflictException('该分类下有子分类，无法删除');
    }

    // 删除分类（文章的 categoryId 会被设置为 null）
    await this.prisma.category.delete({
      where: { id },
    });

    return true;
  }

  async getPostCount(categoryId: string): Promise<number> {
    return this.prisma.post.count({
      where: {
        categoryId,
        status: 'PUBLISHED', // 只统计已发布的文章
      },
    });
  }

  private mapToEntity(category: any): Category {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      order: category.order,
      parentId: category.parentId,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      parent: category.parent,
      children: category.children || [],
      postCount: 0, // 这个值会被 ResolveField 覆盖
    };
  }
}
