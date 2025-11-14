import { Injectable } from '@nestjs/common';
import { BaseDataLoaderService } from '@inkflow/shared-utils';
import { PrismaService } from '../../prisma/prisma.service';
import { Post } from '../entities/post.entity';

@Injectable()
export class PostDataLoader extends BaseDataLoaderService<Post, string> {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  protected async batchLoad(postIds: readonly string[]): Promise<(Post | null)[]> {
    // 批量查询所有文章
    const posts = await this.prisma.post.findMany({
      where: {
        id: {
          in: [...postIds],
        },
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // 创建 ID 到文章的映射
    const postMap = new Map<string, Post>();
    posts.forEach((post: any) => {
      postMap.set(post.id, {
        ...post,
        tags: post.tags.map((pt: any) => pt.tag),
      } as any);
    });

    // 按照请求的顺序返回结果
    return postIds.map(id => postMap.get(id) || null);
  }
}

@Injectable()
export class PostsByCategoryDataLoader extends BaseDataLoaderService<Post[], string> {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  protected async batchLoad(categoryIds: readonly string[]): Promise<Post[][]> {
    // 批量查询所有分类的文章
    const posts = await this.prisma.post.findMany({
      where: {
        categoryId: {
          in: [...categoryIds],
        },
        status: 'PUBLISHED',
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // 按分类分组
    const postsByCategory = new Map<string, Post[]>();
    categoryIds.forEach(id => postsByCategory.set(id, []));

    posts.forEach((post: any) => {
      if (post.categoryId) {
        const categoryPosts = postsByCategory.get(post.categoryId) || [];
        categoryPosts.push({
          ...post,
          tags: post.tags.map((pt: any) => pt.tag),
        } as any);
        postsByCategory.set(post.categoryId, categoryPosts);
      }
    });

    // 按照请求的顺序返回结果
    return categoryIds.map(id => postsByCategory.get(id) || []);
  }
}

@Injectable()
export class PostsByAuthorDataLoader extends BaseDataLoaderService<Post[], string> {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  protected async batchLoad(authorIds: readonly string[]): Promise<Post[][]> {
    // 批量查询所有作者的文章
    const posts = await this.prisma.post.findMany({
      where: {
        authorId: {
          in: [...authorIds],
        },
        status: 'PUBLISHED',
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // 按作者分组
    const postsByAuthor = new Map<string, Post[]>();
    authorIds.forEach(id => postsByAuthor.set(id, []));

    posts.forEach((post: any) => {
      const authorPosts = postsByAuthor.get(post.authorId) || [];
      authorPosts.push({
        ...post,
        tags: post.tags.map((pt: any) => pt.tag),
      } as any);
      postsByAuthor.set(post.authorId, authorPosts);
    });

    // 按照请求的顺序返回结果
    return authorIds.map(id => postsByAuthor.get(id) || []);
  }
}
