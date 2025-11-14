import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostSeries, PostSeriesItem } from './entities/post-series.entity';
import { CreateSeriesInput } from './dto/create-series.input';
import { UpdateSeriesInput } from './dto/update-series.input';
import { AddPostToSeriesInput } from './dto/add-post-to-series.input';

@Injectable()
export class SeriesService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建文章系列
   */
  async create(input: CreateSeriesInput, authorId: string): Promise<PostSeries> {
    // 检查 slug 是否已存在
    const existingSeries = await this.prisma.postSeries.findUnique({
      where: { slug: input.slug },
    });

    if (existingSeries) {
      throw new ConflictException(`Slug "${input.slug}" 已被使用`);
    }

    const series = await this.prisma.postSeries.create({
      data: {
        title: input.title,
        slug: input.slug,
        description: input.description,
        coverImage: input.coverImage,
        authorId,
      },
      include: {
        posts: {
          include: {
            post: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    return this.mapToEntity(series);
  }

  /**
   * 获取所有系列
   */
  async findAll(authorId?: string): Promise<PostSeries[]> {
    const where = authorId ? { authorId } : {};

    const seriesList = await this.prisma.postSeries.findMany({
      where,
      include: {
        posts: {
          include: {
            post: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return seriesList.map((series: any) => this.mapToEntity(series));
  }

  /**
   * 根据 ID 获取系列
   */
  async findById(id: string): Promise<PostSeries | null> {
    const series = await this.prisma.postSeries.findUnique({
      where: { id },
      include: {
        posts: {
          include: {
            post: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!series) {
      return null;
    }

    return this.mapToEntity(series);
  }

  /**
   * 根据 slug 获取系列
   */
  async findBySlug(slug: string): Promise<PostSeries | null> {
    const series = await this.prisma.postSeries.findUnique({
      where: { slug },
      include: {
        posts: {
          include: {
            post: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!series) {
      return null;
    }

    return this.mapToEntity(series);
  }

  /**
   * 更新系列
   */
  async update(input: UpdateSeriesInput, userId: string, userRole?: string): Promise<PostSeries> {
    const existingSeries = await this.prisma.postSeries.findUnique({
      where: { id: input.id },
    });

    if (!existingSeries) {
      throw new NotFoundException(`系列 ${input.id} 不存在`);
    }

    // 检查权限
    const isAuthor = existingSeries.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限编辑此系列');
    }

    const series = await this.prisma.postSeries.update({
      where: { id: input.id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.coverImage !== undefined && { coverImage: input.coverImage }),
      },
      include: {
        posts: {
          include: {
            post: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    return this.mapToEntity(series);
  }

  /**
   * 删除系列
   */
  async delete(id: string, userId: string, userRole?: string): Promise<boolean> {
    const series = await this.prisma.postSeries.findUnique({
      where: { id },
    });

    if (!series) {
      throw new NotFoundException(`系列 ${id} 不存在`);
    }

    // 检查权限
    const isAuthor = series.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限删除此系列');
    }

    await this.prisma.postSeries.delete({
      where: { id },
    });

    return true;
  }

  /**
   * 添加文章到系列
   */
  async addPostToSeries(input: AddPostToSeriesInput, userId: string, userRole?: string): Promise<PostSeries> {
    // 检查系列是否存在
    const series = await this.prisma.postSeries.findUnique({
      where: { id: input.seriesId },
    });

    if (!series) {
      throw new NotFoundException(`系列 ${input.seriesId} 不存在`);
    }

    // 检查权限
    const isAuthor = series.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限编辑此系列');
    }

    // 检查文章是否存在
    const post = await this.prisma.post.findUnique({
      where: { id: input.postId },
    });

    if (!post) {
      throw new NotFoundException(`文章 ${input.postId} 不存在`);
    }

    // 检查文章是否已在系列中
    const existingItem = await this.prisma.postSeriesItem.findUnique({
      where: {
        seriesId_postId: {
          seriesId: input.seriesId,
          postId: input.postId,
        },
      },
    });

    if (existingItem) {
      throw new ConflictException('文章已在此系列中');
    }

    // 添加文章到系列
    await this.prisma.postSeriesItem.create({
      data: {
        seriesId: input.seriesId,
        postId: input.postId,
        order: input.order || 0,
      },
    });

    // 返回更新后的系列
    return this.findById(input.seriesId) as Promise<PostSeries>;
  }

  /**
   * 从系列中移除文章
   */
  async removePostFromSeries(seriesId: string, postId: string, userId: string, userRole?: string): Promise<PostSeries> {
    // 检查系列是否存在
    const series = await this.prisma.postSeries.findUnique({
      where: { id: seriesId },
    });

    if (!series) {
      throw new NotFoundException(`系列 ${seriesId} 不存在`);
    }

    // 检查权限
    const isAuthor = series.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限编辑此系列');
    }

    // 删除关联
    await this.prisma.postSeriesItem.deleteMany({
      where: {
        seriesId,
        postId,
      },
    });

    // 返回更新后的系列
    return this.findById(seriesId) as Promise<PostSeries>;
  }

  /**
   * 更新系列中文章的顺序
   */
  async updatePostOrder(seriesId: string, postId: string, order: number, userId: string, userRole?: string): Promise<PostSeries> {
    // 检查系列是否存在
    const series = await this.prisma.postSeries.findUnique({
      where: { id: seriesId },
    });

    if (!series) {
      throw new NotFoundException(`系列 ${seriesId} 不存在`);
    }

    // 检查权限
    const isAuthor = series.authorId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('您没有权限编辑此系列');
    }

    // 更新顺序
    await this.prisma.postSeriesItem.updateMany({
      where: {
        seriesId,
        postId,
      },
      data: {
        order,
      },
    });

    // 返回更新后的系列
    return this.findById(seriesId) as Promise<PostSeries>;
  }

  /**
   * 获取文章所属的系列
   */
  async getSeriesByPostId(postId: string): Promise<PostSeries | null> {
    const seriesItem = await this.prisma.postSeriesItem.findFirst({
      where: { postId },
      include: {
        series: {
          include: {
            posts: {
              include: {
                post: true,
              },
              orderBy: {
                order: 'asc',
              },
            },
          },
        },
      },
    });

    if (!seriesItem) {
      return null;
    }

    return this.mapToEntity(seriesItem.series);
  }

  /**
   * 映射为实体
   */
  private mapToEntity(series: any): PostSeries {
    return {
      id: series.id,
      title: series.title,
      slug: series.slug,
      description: series.description,
      coverImage: series.coverImage,
      authorId: series.authorId,
      createdAt: series.createdAt,
      updatedAt: series.updatedAt,
      posts: series.posts || [],
      postCount: series.posts?.length || 0,
    };
  }
}
