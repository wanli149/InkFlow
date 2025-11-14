import {
  Resolver,
  Query,
  Mutation,
  Args,
  Context,
  ResolveField,
  Parent,
  ID,
  Int,
} from '@nestjs/graphql';
import { UseGuards, UnauthorizedException } from '@nestjs/common';
import { CommentService } from './comment.service';
import { Comment, CommentStatus } from './entities/comment.entity';
import { CreateCommentInput } from './dto/create-comment.input';
import { UpdateCommentStatusInput } from './dto/update-comment-status.input';
import { CommentPostDto } from './dto/comment-post.dto';

@Resolver(() => Comment)
export class CommentResolver {
  constructor(private commentService: CommentService) {}

  /**
   * 创建评论
   */
  @Mutation(() => Comment, { description: '创建评论' })
  async createComment(
    @Args('input') input: CreateCommentInput,
    @Context() context: any,
  ): Promise<Comment> {
    const userId = context.req?.user?.id || context.req?.userId;
    if (!userId) {
      throw new UnauthorizedException('请先登录');
    }

    const userName = context.req?.user?.name || context.req?.user?.username;
    const userAvatar = context.req?.user?.avatar;

    return this.commentService.create(input, userId, userName, userAvatar);
  }

  /**
   * 查询评论列表
   * - 如果提供 postId，返回该文章的评论
   * - 如果不提供 postId，返回最新评论（用于侧边栏小工具）
   */
  @Query(() => [Comment], { description: '查询评论列表' })
  async comments(
    @Args('postId', { type: () => ID, nullable: true }) postId?: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 5 }) limit?: number,
    @Args('status', { type: () => CommentStatus, nullable: true }) status?: CommentStatus,
  ): Promise<Comment[]> {
    if (postId) {
      return this.commentService.findByPostId(postId);
    }
    return this.commentService.findRecent(limit || 5, status);
  }

  /**
   * 查询所有评论（管理员）
   */
  @Query(() => [Comment], { description: '查询所有评论（管理员）' })
  async allComments(
    @Args('status', { type: () => CommentStatus, nullable: true }) status?: CommentStatus,
    @Context() context?: any,
  ): Promise<Comment[]> {
    // 权限检查
    const userRole = context?.req?.user?.role;
    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.commentService.findAll(status);
  }

  /**
   * 更新评论状态
   */
  @Mutation(() => Comment, { description: '更新评论状态' })
  async updateCommentStatus(
    @Args('input') input: UpdateCommentStatusInput,
    @Context() context: any,
  ): Promise<Comment> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('请先登录');
    }

    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.commentService.updateStatus(input, userId);
  }

  /**
   * 批量更新评论状态
   */
  @Mutation(() => Number, { description: '批量更新评论状态' })
  async batchUpdateCommentStatus(
    @Args('ids', { type: () => [ID] }) ids: string[],
    @Args('status', { type: () => CommentStatus }) status: CommentStatus,
    @Context() context: any,
  ): Promise<number> {
    const userRole = context.req?.user?.role;
    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.commentService.batchUpdateStatus(ids, status);
  }

  /**
   * 删除评论
   */
  @Mutation(() => Boolean, { description: '删除评论' })
  async deleteComment(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('请先登录');
    }

    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.commentService.delete(id, userId);
  }

  /**
   * 批量删除评论
   */
  @Mutation(() => Number, { description: '批量删除评论' })
  async batchDeleteComments(
    @Args('ids', { type: () => [ID] }) ids: string[],
    @Context() context: any,
  ): Promise<number> {
    const userRole = context.req?.user?.role;
    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new UnauthorizedException('需要管理员权限');
    }

    return this.commentService.batchDelete(ids);
  }

  /**
   * 解析评论的回复列表
   */
  @ResolveField(() => [Comment], { nullable: true })
  async replies(@Parent() comment: Comment): Promise<Comment[]> {
    return this.commentService.findRepliesByCommentId(comment.id);
  }

  /**
   * 解析评论的父评论
   */
  @ResolveField(() => Comment, { nullable: true })
  async parent(@Parent() comment: Comment): Promise<Comment | null> {
    if (!comment.parentId) {
      return null;
    }
    return this.commentService.findById(comment.parentId);
  }

  /**
   * 解析作者ID
   * 返回 authorId 字符串，前端可以通过 Federation 查询完整的 User 信息
   */
  @ResolveField(() => String)
  async author(@Parent() comment: Comment): Promise<string> {
    return comment.authorId;
  }

  /**
   * 解析评论所属的文章
   */
  @ResolveField(() => CommentPostDto, { nullable: true })
  async post(@Parent() comment: Comment): Promise<CommentPostDto | null> {
    return this.commentService.getPostInfo(comment.postId);
  }
}
