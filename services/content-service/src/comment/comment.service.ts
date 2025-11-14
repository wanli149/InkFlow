import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Comment, CommentStatus } from './entities/comment.entity';
import { CreateCommentInput } from './dto/create-comment.input';
import { UpdateCommentStatusInput } from './dto/update-comment-status.input';

@Injectable()
export class CommentService {
  private readonly logger = new Logger(CommentService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * 创建评论
   */
  async create(input: CreateCommentInput, authorId: string, authorName?: string, authorAvatar?: string): Promise<Comment> {
    // 验证文章是否存在
    const post = await this.prisma.post.findUnique({
      where: { id: input.postId },
    });

    if (!post) {
      throw new NotFoundException('文章不存在');
    }

    // 如果有父评论，验证父评论是否存在
    if (input.parentId) {
      const parentComment = await this.prisma.comment.findUnique({
        where: { id: input.parentId },
      });

      if (!parentComment) {
        throw new NotFoundException('父评论不存在');
      }
    }

    // 创建评论（默认状态为 APPROVED，如果需要审核功能可以改为 PENDING）
    const comment = await this.prisma.comment.create({
      data: {
        postId: input.postId,
        authorId,
        authorName,
        authorAvatar,
        content: input.content,
        parentId: input.parentId,
        status: CommentStatus.APPROVED, // 直接批准，不需要审核
      },
    });

    // 更新文章评论数（仅统计已批准的评论）
    await this.updatePostCommentCount(input.postId);

    this.logger.log(`评论创建成功: ${comment.id}`);
    return this.mapToEntity(comment);
  }

  /**
   * 查询文章的评论列表（仅返回已批准的评论）
   */
  async findByPostId(postId: string): Promise<Comment[]> {
    const comments = await this.prisma.comment.findMany({
      where: {
        postId,
        status: CommentStatus.APPROVED,
        parentId: null, // 只查询顶级评论
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return comments.map((c: any) => this.mapToEntity(c));
  }

  /**
   * 查询评论的回复列表
   */
  async findRepliesByCommentId(commentId: string): Promise<Comment[]> {
    const replies = await this.prisma.comment.findMany({
      where: {
        parentId: commentId,
        status: CommentStatus.APPROVED,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return replies.map((r: any) => this.mapToEntity(r));
  }

  /**
   * 查询所有评论（管理员用）
   */
  async findAll(status?: CommentStatus): Promise<Comment[]> {
    const where = status ? { status } : {};

    const comments = await this.prisma.comment.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return comments.map((c: any) => this.mapToEntity(c));
  }

  /**
   * 查询最新评论（用于侧边栏小工具）
   */
  async findRecent(limit: number = 5, status?: CommentStatus): Promise<Comment[]> {
    const where = status ? { status } : { status: CommentStatus.APPROVED };

    const comments = await this.prisma.comment.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return comments.map((c: any) => this.mapToEntity(c));
  }

  /**
   * 根据ID查询评论
   */
  async findById(id: string): Promise<Comment | null> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      return null;
    }

    return this.mapToEntity(comment);
  }

  /**
   * 更新评论状态
   */
  async updateStatus(input: UpdateCommentStatusInput, userId: string): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({
      where: { id: input.id },
    });

    if (!comment) {
      throw new NotFoundException('评论不存在');
    }

    // 更新状态
    const updated = await this.prisma.comment.update({
      where: { id: input.id },
      data: { status: input.status },
    });

    // 更新文章评论数
    await this.updatePostCommentCount(comment.postId);

    this.logger.log(`评论状态更新: ${input.id} -> ${input.status}`);
    return this.mapToEntity(updated);
  }

  /**
   * 批量更新评论状态
   */
  async batchUpdateStatus(ids: string[], status: CommentStatus): Promise<number> {
    const result = await this.prisma.comment.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });

    // 获取所有受影响的文章ID并更新评论数
    const comments = await this.prisma.comment.findMany({
      where: { id: { in: ids } },
      select: { postId: true },
    });

    const postIds = [...new Set(comments.map((c: any) => c.postId))];
    await Promise.all(postIds.map((postId: any) => this.updatePostCommentCount(postId)));

    this.logger.log(`批量更新评论状态: ${result.count} 条评论 -> ${status}`);
    return result.count;
  }

  /**
   * 删除评论
   */
  async delete(id: string, userId: string): Promise<boolean> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('评论不存在');
    }

    // 删除评论（级联删除回复）
    await this.prisma.comment.delete({
      where: { id },
    });

    // 更新文章评论数
    await this.updatePostCommentCount(comment.postId);

    this.logger.log(`评论删除成功: ${id}`);
    return true;
  }

  /**
   * 批量删除评论
   */
  async batchDelete(ids: string[]): Promise<number> {
    // 获取所有受影响的文章ID
    const comments = await this.prisma.comment.findMany({
      where: { id: { in: ids } },
      select: { postId: true },
    });

    const result = await this.prisma.comment.deleteMany({
      where: { id: { in: ids } },
    });

    // 更新文章评论数
    const postIds = [...new Set(comments.map((c: any) => c.postId))];
    await Promise.all(postIds.map((postId: any) => this.updatePostCommentCount(postId)));

    this.logger.log(`批量删除评论: ${result.count} 条`);
    return result.count;
  }

  /**
   * 更新文章的评论数
   */
  private async updatePostCommentCount(postId: string): Promise<void> {
    const count = await this.prisma.comment.count({
      where: {
        postId,
        status: CommentStatus.APPROVED,
      },
    });

    await this.prisma.post.update({
      where: { id: postId },
      data: { commentCount: count },
    });
  }

  /**
   * 获取文章信息（用于评论的 post 字段解析）
   */
  async getPostInfo(postId: string): Promise<{ id: string; title: string; slug: string } | null> {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, title: true, slug: true },
    });

    return post;
  }

  /**
   * 映射为实体
   */
  private mapToEntity(comment: any): Comment {
    return {
      id: comment.id,
      postId: comment.postId,
      authorId: comment.authorId,
      authorName: comment.authorName,
      authorAvatar: comment.authorAvatar,
      content: comment.content,
      status: comment.status as CommentStatus,
      parentId: comment.parentId,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }
}
