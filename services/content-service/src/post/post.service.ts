import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Post } from './entities/post.entity';
import { AccessLevel } from './enums/access-level.enum';
import { PostStatus } from './enums/post-status.enum';
import { CreatePostInput } from './dto/create-post.input';
import { UpdatePostInput } from './dto/update-post.input';
import { AccessControlService } from './services/access-control.service';

@Injectable()
export class PostService {
  constructor(
    private prisma: PrismaService,
    private accessControl: AccessControlService,
  ) {}

  async findById(
    id: string,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): Promise<Post | null> {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!post) {
      return null;
    }

    return this.mapToEntityWithAccessControl(
      post,
      userMembershipLevel,
      isAuthenticated,
    );
  }

  async findBySlug(
    slug: string,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): Promise<Post | null> {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!post) {
      return null;
    }

    // 增加浏览次数
    await this.incrementViewCount(post.id);

    return this.mapToEntityWithAccessControl(
      post,
      userMembershipLevel,
      isAuthenticated,
    );
  }

  async findAll(options: {
    status?: PostStatus;
    limit?: number;
    offset?: number;
    categoryId?: string;
    featured?: boolean;
    orderBy?: string;
  } = {}): Promise<Post[]> {
    const {
      status,
      limit = 10,
      offset = 0,
      categoryId,
      featured,
      orderBy = 'publishedAt',
    } = options;

    // 构建查询条件
    const where: any = {};
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (featured !== undefined) where.featured = featured;

    // 构建排序条件
    let orderByClause: any = { publishedAt: 'desc' };
    if (orderBy === 'viewCount') {
      orderByClause = { viewCount: 'desc' };
    } else if (orderBy === 'createdAt') {
      orderByClause = { createdAt: 'desc' };
    } else if (orderBy === 'title') {
      orderByClause = { title: 'asc' };
    }

    const posts = await this.prisma.post.findMany({
      where,
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: orderByClause,
      take: limit,
      skip: offset,
    });

    return posts.map((post: any) => this.mapToEntity(post));
  }

  async findByAuthor(
    authorId: string,
    limit: number = 10,
    offset: number = 0,
  ): Promise<Post[]> {
    const posts = await this.prisma.post.findMany({
      where: { authorId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return posts.map((post: any) => this.mapToEntity(post));
  }

  async findByCategory(
    categoryId: string,
    limit: number = 10,
    offset: number = 0,
  ): Promise<Post[]> {
    const posts = await this.prisma.post.findMany({
      where: { categoryId, status: PostStatus.PUBLISHED },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return posts.map((post: any) => this.mapToEntity(post));
  }

  async create(input: CreatePostInput, authorId: string): Promise<Post> {
    // 检查 slug 是否已存在
    const existingPost = await this.prisma.post.findUnique({
      where: { slug: input.slug },
    });

    if (existingPost) {
      throw new ConflictException(`Slug "${input.slug}" 已被使用`);
    }

    // 验证分类是否存在
    if (input.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: input.categoryId },
      });

      if (!category) {
        throw new NotFoundException(`分类 ${input.categoryId} 不存在`);
      }
    }

    // 验证标签是否存在
    if (input.tagIds && input.tagIds.length > 0) {
      const tags = await this.prisma.tag.findMany({
        where: { id: { in: input.tagIds } },
      });

      if (tags.length !== input.tagIds.length) {
        throw new NotFoundException('部分标签不存在');
      }
    }

    // 注意：资源链接现在是独立表，通过 ResourceService 单独管理

    // 创建文章
    const post = await this.prisma.post.create({
      data: {
        title: input.title,
        slug: input.slug,
        content: input.content,
        excerpt: input.excerpt || undefined,
        accessLevel: input.accessLevel || AccessLevel.PUBLIC,
        status: PostStatus.DRAFT,
        authorId,
        categoryId: input.categoryId || undefined,
        metaTitle: input.metaTitle || undefined,
        metaDescription: input.metaDescription || undefined,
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

    // 关联标签
    if (input.tagIds && input.tagIds.length > 0) {
      await this.prisma.postTag.createMany({
        data: input.tagIds.map((tagId) => ({
          postId: post.id,
          tagId,
        })),
      });

      // 重新获取文章以包含标签
      const postWithTags = await this.prisma.post.findUnique({
        where: { id: post.id },
        include: {
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
      });

      const mappedPost = this.mapToEntity(postWithTags);
      return mappedPost;
    }

    const mappedPost = this.mapToEntity(post);
    return mappedPost;
  }

  async update(input: UpdatePostInput, userId: string, userRole?: string): Promise<Post> {
    // 获取现有文章
    const existingPost = await this.prisma.post.findUnique({
      where: { id: input.id },
    });

    if (!existingPost) {
      throw new NotFoundException(`文章 ${input.id} 不存在`);
    }

    // 检查权限：作者可以编辑自己的文章，管理员可以编辑任何文章
    const isAuthor = existingPost.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    
    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限编辑此文章');
    }

    // 如果更新 slug，检查是否已被使用
    if (input.slug && input.slug !== existingPost.slug) {
      const slugExists = await this.prisma.post.findUnique({
        where: { slug: input.slug },
      });

      if (slugExists) {
        throw new ConflictException(`Slug "${input.slug}" 已被使用`);
      }
    }

    // 验证分类
    if (input.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: input.categoryId },
      });

      if (!category) {
        throw new NotFoundException(`分类 ${input.categoryId} 不存在`);
      }
    }

    // 注意：资源链接现在是独立表，通过 ResourceService 单独管理

    // 更新文章
    const post = await this.prisma.post.update({
      where: { id: input.id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.slug && { slug: input.slug }),
        ...(input.content && { content: input.content }),
        ...(input.excerpt !== undefined && { excerpt: input.excerpt }),
        ...(input.accessLevel && { accessLevel: input.accessLevel }),
        ...(input.status && { status: input.status }),
        ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
        ...(input.metaTitle !== undefined && { metaTitle: input.metaTitle }),
        ...(input.metaDescription !== undefined && { metaDescription: input.metaDescription }),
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

    // 更新标签关联
    if (input.tagIds !== undefined) {
      // 删除现有标签关联
      await this.prisma.postTag.deleteMany({
        where: { postId: input.id },
      });

      // 创建新的标签关联
      if (input.tagIds.length > 0) {
        await this.prisma.postTag.createMany({
          data: input.tagIds.map((tagId) => ({
            postId: input.id,
            tagId,
          })),
        });
      }

      // 重新获取文章以包含更新后的标签
      const postWithTags = await this.prisma.post.findUnique({
        where: { id: input.id },
        include: {
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
      });

      const mappedPost = this.mapToEntity(postWithTags);
      return mappedPost;
    }

    const mappedPost = this.mapToEntity(post);
    return mappedPost;
  }

  async delete(id: string, userId: string, userRole?: string): Promise<boolean> {
    // 获取文章
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${id} 不存在`);
    }

    // 检查权限：作者可以删除自己的文章，管理员可以删除任何文章
    const isAuthor = post.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    
    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限删除此文章');
    }

    // 删除文章（级联删除标签关联和评论）
    await this.prisma.post.delete({
      where: { id },
    });

    return true;
  }

  async publish(id: string, userId: string, userRole?: string): Promise<Post> {
    // 获取文章
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${id} 不存在`);
    }

    // 检查权限：作者可以发布自己的文章，管理员可以发布任何文章
    const isAuthor = post.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    
    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限发布此文章');
    }

    // 发布文章
    const publishedPost = await this.prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.PUBLISHED,
        publishedAt: post.publishedAt || new Date(),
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

    const mappedPost = this.mapToEntity(publishedPost);
    return mappedPost;
  }

  async archive(id: string, userId: string, userRole?: string): Promise<Post> {
    // 获取文章
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${id} 不存在`);
    }

    // 检查权限：作者可以归档自己的文章，管理员可以归档任何文章
    const isAuthor = post.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    
    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限归档此文章');
    }

    // 归档文章
    const archivedPost = await this.prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.ARCHIVED,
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

    return this.mapToEntity(archivedPost);
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.prisma.post.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });
  }

  private mapToEntity(post: any): Post {
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      accessLevel: post.accessLevel as AccessLevel,
      status: post.status as PostStatus,
      authorId: post.authorId,
      author: post.authorId, // author字段返回authorId字符串
      resources: post.resources || [], // 资源链接现在是独立表，通过关联查询
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      featuredImage: post.featuredImage,
      featured: post.featured || false,
      viewCount: post.viewCount,
      commentCount: post.commentCount,
      likeCount: post.likeCount || 0,
      publishedAt: post.publishedAt,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      category: post.category,
      tags: post.tags ? post.tags.map((pt: any) => pt.tag) : [],
    };
  }

  /**
   * 将数据库记录映射为实体，并根据用户权限过滤内容
   */
  private mapToEntityWithAccessControl(
    post: any,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): Post {
    const entity = this.mapToEntity(post);
    const accessLevel = entity.accessLevel;

    // 检查用户是否有权限访问完整内容
    const hasAccess = this.accessControl.canAccessContent(
      accessLevel,
      userMembershipLevel,
      isAuthenticated,
    );

    // 如果没有权限，过滤内容
    if (!hasAccess) {
      entity.content = this.accessControl.filterContent(
        entity.content,
        accessLevel,
        userMembershipLevel,
        isAuthenticated,
      );

      // 同时清空资源链接
      entity.resources = [];
    }

    return entity;
  }

  /**
   * 检查用户是否有权限访问指定访问级别的内容
   */
  canUserAccessLevel(
    accessLevel: AccessLevel,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): boolean {
    return this.accessControl.canAccessContent(
      accessLevel,
      userMembershipLevel,
      isAuthenticated,
    );
  }

  /**
   * 获取文章统计数据
   */
  async getPostStats(): Promise<{
    totalPosts: number;
    publishedPosts: number;
    draftPosts: number;
    newPostsThisMonth: number;
    totalViews: number;
  }> {
    // 总文章数
    const totalPosts = await this.prisma.post.count();

    // 已发布文章数
    const publishedPosts = await this.prisma.post.count({
      where: {
        status: PostStatus.PUBLISHED,
      },
    });

    // 草稿数
    const draftPosts = await this.prisma.post.count({
      where: {
        status: PostStatus.DRAFT,
      },
    });

    // 本月新增文章
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newPostsThisMonth = await this.prisma.post.count({
      where: {
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    // 总浏览量
    const viewsResult = await this.prisma.post.aggregate({
      _sum: {
        viewCount: true,
      },
    });

    const totalViews = viewsResult._sum.viewCount || 0;

    return {
      totalPosts,
      publishedPosts,
      draftPosts,
      newPostsThisMonth,
      totalViews,
    };
  }

  /**
   * 搜索文章（使用 PostgreSQL 全文搜索）
   */
  async searchPosts(
    query: string,
    options: {
      page?: number;
      limit?: number;
      categoryId?: string;
      tagIds?: string[];
    } = {},
  ): Promise<{ items: Post[]; total: number; page: number; limit: number; hasMore: boolean }> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    // 构建搜索条件
    const where: any = {
      status: PostStatus.PUBLISHED,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
        { excerpt: { contains: query, mode: 'insensitive' } },
      ],
    };

    // 添加分类过滤
    if (options.categoryId) {
      where.categoryId = options.categoryId;
    }

    // 添加标签过滤
    if (options.tagIds && options.tagIds.length > 0) {
      where.tags = {
        some: {
          id: { in: options.tagIds },
        },
      };
    }

    // 查询总数
    const total = await this.prisma.post.count({ where });

    // 查询结果
    const items = await this.prisma.post.findMany({
      where,
      skip,
      take: limit,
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

    // 转换为 Post 实体
    const posts = items.map((item: any) => this.mapToEntity(item));

    return {
      items: posts,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }

  /**
   * 点赞文章
   */
  async likePost(postId: string, userId: string): Promise<Post> {
    // 检查文章是否存在
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${postId} 不存在`);
    }

    // 检查是否已经点赞
    const existingLike = await this.prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (existingLike) {
      throw new ConflictException('您已经点赞过此文章');
    }

    // 创建点赞记录并增加点赞数
    await this.prisma.$transaction([
      this.prisma.postLike.create({
        data: {
          postId,
          userId,
        },
      }),
      this.prisma.post.update({
        where: { id: postId },
        data: {
          likeCount: {
            increment: 1,
          },
        },
      }),
    ]);

    // 返回更新后的文章
    const updatedPost = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return this.mapToEntity(updatedPost);
  }

  /**
   * 取消点赞文章
   */
  async unlikePost(postId: string, userId: string): Promise<Post> {
    // 检查文章是否存在
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${postId} 不存在`);
    }

    // 检查是否已经点赞
    const existingLike = await this.prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (!existingLike) {
      throw new NotFoundException('您还未点赞此文章');
    }

    // 删除点赞记录并减少点赞数
    await this.prisma.$transaction([
      this.prisma.postLike.delete({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      }),
      this.prisma.post.update({
        where: { id: postId },
        data: {
          likeCount: {
            decrement: 1,
          },
        },
      }),
    ]);

    // 返回更新后的文章
    const updatedPost = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return this.mapToEntity(updatedPost);
  }

  /**
   * 检查用户是否点赞了文章
   */
  async hasUserLikedPost(postId: string, userId: string): Promise<boolean> {
    const like = await this.prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    return !!like;
  }

  /**
   * 获取相关文章推荐
   */
  async getRelatedPosts(postId: string, limit: number = 5): Promise<Post[]> {
    // 获取当前文章
    const currentPost = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!currentPost) {
      return [];
    }

    // 提取标签 ID
    const tagIds = currentPost.tags.map((pt: any) => pt.tag.id);

    // 构建查询条件
    const where: any = {
      id: { not: postId }, // 排除当前文章
      status: PostStatus.PUBLISHED,
      OR: [],
    };

    // 如果有分类，添加分类匹配
    if (currentPost.categoryId) {
      where.OR.push({
        categoryId: currentPost.categoryId,
      });
    }

    // 如果有标签，添加标签匹配
    if (tagIds.length > 0) {
      where.OR.push({
        tags: {
          some: {
            tagId: { in: tagIds },
          },
        },
      });
    }

    // 如果没有匹配条件，返回最新文章
    if (where.OR.length === 0) {
      delete where.OR;
    }

    // 查询相关文章
    const relatedPosts = await this.prisma.post.findMany({
      where,
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        publishedAt: 'desc',
      },
      take: limit,
    });

    return relatedPosts.map((post: any) => this.mapToEntity(post));
  }
}
  