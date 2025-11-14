import DataLoader from 'dataloader';
import { Injectable, Scope } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Category } from '../entities/category.entity';

/**
 * Category DataLoader
 * 
 * 解决 N+1 查询问题：批量获取文章分类信息
 * 
 * 使用场景：
 * - 当查询多篇文章时，避免为每篇文章单独查询分类
 * - 将多个分类查询合并为一次批量查询
 */
@Injectable({ scope: Scope.REQUEST })
export class CategoryLoader {
  private loader: DataLoader<string, Category | null>;

  constructor(private prisma: PrismaService) {
    this.loader = new DataLoader<string, Category | null>(
      async (categoryIds: readonly string[]) => {
        return this.batchLoadCategories(categoryIds as string[]);
      },
      {
        cache: true,
        maxBatchSize: 100,
      }
    );
  }

  /**
   * 加载单个分类
   */
  async load(categoryId: string): Promise<Category | null> {
    return this.loader.load(categoryId);
  }

  /**
   * 批量加载多个分类
   */
  async loadMany(categoryIds: string[]): Promise<(Category | null)[]> {
    return this.loader.loadMany(categoryIds) as Promise<(Category | null)[]>;
  }

  /**
   * 批量查询分类信息
   */
  private async batchLoadCategories(categoryIds: string[]): Promise<(Category | null)[]> {
    try {
      // 批量查询分类
      const categories = await this.prisma.category.findMany({
        where: {
          id: {
            in: categoryIds,
          },
        },
      });

      // 创建 ID 到分类的映射
      const categoryMap = new Map(
        categories.map((category: any) => [
          category.id,
          this.mapToEntity(category),
        ])
      );

      // 按照请求的顺序返回分类
      return categoryIds.map(id => categoryMap.get(id) ?? null) as (Category | null)[];
    } catch (error) {
      console.error('Error in batchLoadCategories:', error);
      return categoryIds.map(() => null);
    }
  }

  /**
   * 清除缓存
   */
  clear(categoryId: string): void {
    this.loader.clear(categoryId);
  }

  /**
   * 清除所有缓存
   */
  clearAll(): void {
    this.loader.clearAll();
  }

  /**
   * 映射数据库记录到实体
   */
  private mapToEntity(category: any): Category {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentId: category.parentId,
      order: category.order,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      children: category.children || [],
      postCount: 0, // 这个值会被 ResolveField 覆盖
    };
  }
}
