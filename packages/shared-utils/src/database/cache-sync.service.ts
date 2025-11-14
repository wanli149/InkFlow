/**
 * 缓存字段同步服务
 * 用于保持数据库中的缓存字段（如 postCount）与实际数据一致
 */

import { PrismaClient } from '@prisma/client';

export interface CacheSyncConfig {
  /**
   * 同步间隔（毫秒）
   */
  syncInterval?: number;

  /**
   * 是否在启动时立即同步
   */
  syncOnStart?: boolean;

  /**
   * 是否启用自动同步
   */
  autoSync?: boolean;
}

export abstract class CacheSyncService {
  protected prisma: PrismaClient;
  protected config: Required<CacheSyncConfig>;
  private syncTimer?: NodeJS.Timeout;

  constructor(prisma: PrismaClient, config: CacheSyncConfig = {}) {
    this.prisma = prisma;
    this.config = {
      syncInterval: config.syncInterval || 3600000, // 默认 1 小时
      syncOnStart: config.syncOnStart ?? true,
      autoSync: config.autoSync ?? true,
    };
  }

  /**
   * 启动同步服务
   */
  async start(): Promise<void> {
    if (this.config.syncOnStart) {
      await this.syncAll();
    }

    if (this.config.autoSync) {
      this.syncTimer = setInterval(() => {
        this.syncAll().catch((error) => {
          console.error('Cache sync failed:', error);
        });
      }, this.config.syncInterval);
    }
  }

  /**
   * 停止同步服务
   */
  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = undefined;
    }
  }

  /**
   * 同步所有缓存字段
   */
  abstract syncAll(): Promise<void>;

  /**
   * 验证缓存一致性
   */
  abstract validate(): Promise<{ valid: boolean; errors: string[] }>;
}

/**
 * Content Service 缓存同步
 */
export class ContentCacheSyncService extends CacheSyncService {
  /**
   * 同步所有缓存字段
   */
  async syncAll(): Promise<void> {
    console.log('[CacheSync] Starting cache synchronization...');
    const startTime = Date.now();

    await Promise.all([
      this.syncCategoryPostCounts(),
      this.syncTagPostCounts(),
      this.syncPostCommentCounts(),
      this.syncPostLikeCounts(),
    ]);

    const duration = Date.now() - startTime;
    console.log(`[CacheSync] Synchronization completed in ${duration}ms`);
  }

  /**
   * 同步分类的文章数量
   */
  async syncCategoryPostCounts(): Promise<void> {
    const categories = await (this.prisma as any).category.findMany({
      select: {
        id: true,
        _count: {
          select: { posts: true },
        },
      },
    });

    for (const category of categories) {
      const actualCount = category._count.posts;
      await (this.prisma as any).category.update({
        where: { id: category.id },
        data: { postCount: actualCount },
      });
    }

    console.log(`[CacheSync] Synced ${categories.length} category post counts`);
  }

  /**
   * 同步标签的文章数量
   */
  async syncTagPostCounts(): Promise<void> {
    const tags = await (this.prisma as any).tag.findMany({
      select: {
        id: true,
        _count: {
          select: { posts: true },
        },
      },
    });

    for (const tag of tags) {
      const actualCount = tag._count.posts;
      await (this.prisma as any).tag.update({
        where: { id: tag.id },
        data: { postCount: actualCount },
      });
    }

    console.log(`[CacheSync] Synced ${tags.length} tag post counts`);
  }

  /**
   * 同步文章的评论数量
   */
  async syncPostCommentCounts(): Promise<void> {
    const posts = await (this.prisma as any).post.findMany({
      select: {
        id: true,
        _count: {
          select: { comments: true },
        },
      },
    });

    for (const post of posts) {
      const actualCount = post._count.comments;
      await (this.prisma as any).post.update({
        where: { id: post.id },
        data: { commentCount: actualCount },
      });
    }

    console.log(`[CacheSync] Synced ${posts.length} post comment counts`);
  }

  /**
   * 同步文章的点赞数量
   */
  async syncPostLikeCounts(): Promise<void> {
    const posts = await (this.prisma as any).post.findMany({
      select: {
        id: true,
        _count: {
          select: { likes: true },
        },
      },
    });

    for (const post of posts) {
      const actualCount = post._count.likes;
      await (this.prisma as any).post.update({
        where: { id: post.id },
        data: { likeCount: actualCount },
      });
    }

    console.log(`[CacheSync] Synced ${posts.length} post like counts`);
  }

  /**
   * 验证缓存一致性
   */
  async validate(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // 验证分类
    const categories = await (this.prisma as any).category.findMany({
      select: {
        id: true,
        name: true,
        postCount: true,
        _count: {
          select: { posts: true },
        },
      },
    });

    for (const category of categories) {
      if (category.postCount !== category._count.posts) {
        errors.push(
          `Category "${category.name}" (${category.id}): cached=${category.postCount}, actual=${category._count.posts}`
        );
      }
    }

    // 验证标签
    const tags = await (this.prisma as any).tag.findMany({
      select: {
        id: true,
        name: true,
        postCount: true,
        _count: {
          select: { posts: true },
        },
      },
    });

    for (const tag of tags) {
      if (tag.postCount !== tag._count.posts) {
        errors.push(
          `Tag "${tag.name}" (${tag.id}): cached=${tag.postCount}, actual=${tag._count.posts}`
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

/**
 * 创建 Prisma 中间件来自动更新缓存字段
 */
export function createCacheSyncMiddleware() {
  return async (params: any, next: any) => {
    const result = await next(params);

    // 文章创建/删除时更新分类和标签的计数
    if (params.model === 'Post') {
      if (params.action === 'create' || params.action === 'delete') {
        const post = params.action === 'create' ? result : params.args.where;
        
        // 更新分类计数
        if (post.categoryId) {
          await updateCategoryCount(params.runInTransaction, post.categoryId);
        }
      }
    }

    // 评论创建/删除时更新文章的评论计数
    if (params.model === 'Comment') {
      if (params.action === 'create' || params.action === 'delete') {
        const comment = params.action === 'create' ? result : params.args.where;
        if (comment.postId) {
          await updatePostCommentCount(params.runInTransaction, comment.postId);
        }
      }
    }

    // 点赞创建/删除时更新文章的点赞计数
    if (params.model === 'PostLike') {
      if (params.action === 'create' || params.action === 'delete') {
        const like = params.action === 'create' ? result : params.args.where;
        if (like.postId) {
          await updatePostLikeCount(params.runInTransaction, like.postId);
        }
      }
    }

    // PostTag 创建/删除时更新标签计数
    if (params.model === 'PostTag') {
      if (params.action === 'create' || params.action === 'delete') {
        const postTag = params.action === 'create' ? result : params.args.where;
        if (postTag.tagId) {
          await updateTagCount(params.runInTransaction, postTag.tagId);
        }
      }
    }

    return result;
  };
}

/**
 * 更新分类的文章计数
 */
async function updateCategoryCount(prisma: any, categoryId: string): Promise<void> {
  const count = await prisma.post.count({
    where: { categoryId, deletedAt: null },
  });

  await prisma.category.update({
    where: { id: categoryId },
    data: { postCount: count },
  });
}

/**
 * 更新标签的文章计数
 */
async function updateTagCount(prisma: any, tagId: string): Promise<void> {
  const count = await prisma.postTag.count({
    where: { tagId },
  });

  await prisma.tag.update({
    where: { id: tagId },
    data: { postCount: count },
  });
}

/**
 * 更新文章的评论计数
 */
async function updatePostCommentCount(prisma: any, postId: string): Promise<void> {
  const count = await prisma.comment.count({
    where: { postId, status: 'APPROVED' },
  });

  await prisma.post.update({
    where: { id: postId },
    data: { commentCount: count },
  });
}

/**
 * 更新文章的点赞计数
 */
async function updatePostLikeCount(prisma: any, postId: string): Promise<void> {
  const count = await prisma.postLike.count({
    where: { postId },
  });

  await prisma.post.update({
    where: { id: postId },
    data: { likeCount: count },
  });
}
