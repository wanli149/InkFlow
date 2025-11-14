import DataLoader from 'dataloader';
import { Injectable, Scope } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Tag } from '../entities/tag.entity';

/**
 * Tag DataLoader
 * 
 * 解决 N+1 查询问题：批量获取标签信息
 * 
 * 使用场景：
 * - 当查询多篇文章的标签时，避免重复查询相同的标签
 * - 将多个标签查询合并为一次批量查询
 */
@Injectable({ scope: Scope.REQUEST })
export class TagLoader {
  private loader: DataLoader<string, Tag | null>;

  constructor(private prisma: PrismaService) {
    this.loader = new DataLoader<string, Tag | null>(
      async (tagIds: readonly string[]) => {
        return this.batchLoadTags(tagIds as string[]);
      },
      {
        cache: true,
        maxBatchSize: 100,
      }
    );
  }

  /**
   * 加载单个标签
   */
  async load(tagId: string): Promise<Tag | null> {
    return this.loader.load(tagId);
  }

  /**
   * 批量加载多个标签
   */
  async loadMany(tagIds: string[]): Promise<(Tag | null)[]> {
    return this.loader.loadMany(tagIds) as Promise<(Tag | null)[]>;
  }

  /**
   * 批量查询标签信息
   */
  private async batchLoadTags(tagIds: string[]): Promise<(Tag | null)[]> {
    try {
      // 批量查询标签
      const tags = await this.prisma.tag.findMany({
        where: {
          id: {
            in: tagIds,
          },
        },
      });

      // 创建 ID 到标签的映射
      const tagMap = new Map(
        tags.map((tag: any) => [tag.id, this.mapToEntity(tag)])
      );

      // 按照请求的顺序返回标签
      return tagIds.map(id => tagMap.get(id) ?? null) as (Tag | null)[];
    } catch (error) {
      console.error('Error in batchLoadTags:', error);
      return tagIds.map(() => null);
    }
  }

  /**
   * 清除缓存
   */
  clear(tagId: string): void {
    this.loader.clear(tagId);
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
  private mapToEntity(tag: any): Tag {
    return {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
    };
  }
}
