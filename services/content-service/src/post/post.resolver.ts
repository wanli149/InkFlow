import { Resolver, Query, Mutation, Args, ID, Int, ResolveField, Parent, Context } from '@nestjs/graphql';
import { PostService } from './post.service';
import { Post } from './entities/post.entity';
import { PostStats } from './entities/post-stats.entity';
import { SearchPostsResult } from './entities/search-result.entity';
import { PostStatus } from './enums/post-status.enum';
import { CreatePostInput } from './dto/create-post.input';
import { UpdatePostInput } from './dto/update-post.input';
import { SearchPostsInput } from './dto/search-posts.input';
import { UnauthorizedException, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { AuthorLoader } from './loaders/author.loader';
import { CategoryLoader } from '../category/loaders/category.loader';
import { TagLoader } from '../tag/loaders/tag.loader';

@Resolver(() => Post)
export class PostResolver {
  constructor(
    private postService: PostService,
    private authorLoader: AuthorLoader,
    private categoryLoader: CategoryLoader,
    private tagLoader: TagLoader,
  ) {}

  @Query(() => Post, { nullable: true })
  async post(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<Post | null> {
    const userMembershipLevel = context.req?.user?.membershipLevel;
    const isAuthenticated = !!context.req?.user;

    return this.postService.findById(id, userMembershipLevel, isAuthenticated);
  }

  @Query(() => Post, { nullable: true })
  async postBySlug(
    @Args('slug') slug: string,
    @Context() context: any,
  ): Promise<Post | null> {
    const userMembershipLevel = context.req?.user?.membershipLevel;
    const isAuthenticated = !!context.req?.user;

    return this.postService.findBySlug(slug, userMembershipLevel, isAuthenticated);
  }

  @Query(() => [Post])
  async posts(
    @Args('status', { type: () => PostStatus, nullable: true }) status?: PostStatus,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit?: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset?: number,
    @Args('categoryId', { type: () => ID, nullable: true }) categoryId?: string,
    @Args('featured', { type: () => Boolean, nullable: true }) featured?: boolean,
    @Args('orderBy', { nullable: true }) orderBy?: string,
  ): Promise<Post[]> {
    return this.postService.findAll({
      status,
      limit,
      offset,
      categoryId,
      featured,
      orderBy,
    });
  }

  @Query(() => [Post])
  async postsByAuthor(
    @Args('authorId', { type: () => ID }) authorId: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit?: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset?: number,
  ): Promise<Post[]> {
    return this.postService.findByAuthor(authorId, limit, offset);
  }

  @Query(() => [Post])
  async postsByCategory(
    @Args('categoryId', { type: () => ID }) categoryId: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit?: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset?: number,
  ): Promise<Post[]> {
    return this.postService.findByCategory(categoryId, limit, offset);
  }

  @Query(() => Boolean)
  async canAccessPost(
    @Args('postId', { type: () => ID }) postId: string,
    @Context() context: any,
  ): Promise<boolean> {
    const post = await this.postService.findById(postId);
    
    if (!post) {
      return false;
    }

    const userMembershipLevel = context.req?.user?.membershipLevel;
    const isAuthenticated = !!context.req?.user;

    return this.postService.canUserAccessLevel(
      post.accessLevel,
      userMembershipLevel,
      isAuthenticated,
    );
  }

  @Query(() => PostStats, { description: '获取文章统计数据' })
  async postStats(): Promise<PostStats> {
    return this.postService.getPostStats();
  }

  // Mutations
  @Mutation(() => Post)
  async createPost(
    @Args('input') input: CreatePostInput,
    @Context() context: any,
  ): Promise<Post> {
    // 从 Context 获取用户信息（由 Gateway 注入）
    const userId = context.req?.user?.id || context.req?.userId;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能创建文章');
    }

    return this.postService.create(input, userId);
  }

  @Mutation(() => Post)
  async updatePost(
    @Args('input') input: UpdatePostInput,
    @Context() context: any,
  ): Promise<Post> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能更新文章');
    }

    return this.postService.update(input, userId, userRole);
  }

  @Mutation(() => Boolean)
  async deletePost(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能删除文章');
    }

    return this.postService.delete(id, userId, userRole);
  }

  @Mutation(() => Post)
  async publishPost(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<Post> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能发布文章');
    }

    return this.postService.publish(id, userId, userRole);
  }

  @Mutation(() => Post)
  async archivePost(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<Post> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能归档文章');
    }

    return this.postService.archive(id, userId, userRole);
  }

  // 注意：以下方法已废弃，资源链接现在是独立表，通过 ResourceService 管理
  // 请使用 ResourceResolver 中的 createResourceLink 和 deleteResourceLink 方法

  // 字段解析器：判断内容是否受限
  @ResolveField(() => Boolean)
  async isRestricted(
    @Parent() post: Post,
    @Context() context: any,
  ): Promise<boolean> {
    const userMembershipLevel = context.req?.user?.membershipLevel;
    const isAuthenticated = !!context.req?.user;

    return !this.postService.canUserAccessLevel(
      post.accessLevel,
      userMembershipLevel,
      isAuthenticated,
    );
  }

  // 返回作者ID（字符串）而不是User对象
  // 前端可以通过authorId查询User信息
  @ResolveField(() => String)
  async author(@Parent() post: Post): Promise<string> {
    return post.authorId;
  }

  // 使用 DataLoader 批量加载分类信息
  @ResolveField()
  async category(@Parent() post: Post) {
    if (!post.category?.id) {
      return null;
    }
    
    // 使用 CategoryLoader 批量加载
    return this.categoryLoader.load(post.category.id);
  }

  // 使用 DataLoader 批量加载标签信息
  @ResolveField()
  async tags(@Parent() post: Post) {
    if (!post.tags || post.tags.length === 0) {
      return [];
    }
    
    // 提取标签 ID
    const tagIds = post.tags.map(tag => tag.id);
    
    // 使用 TagLoader 批量加载
    const tags = await this.tagLoader.loadMany(tagIds);
    
    // 过滤掉 null 值
    return tags.filter(tag => tag !== null);
  }

  /**
   * 搜索文章
   */
  @Query(() => SearchPostsResult, {
    name: 'searchPosts',
    description: '搜索文章（使用 PostgreSQL 全文搜索）',
  })
  async searchPosts(
    @Args('input') input: SearchPostsInput,
  ): Promise<SearchPostsResult> {
    return this.postService.searchPosts(input.query, {
      page: input.page,
      limit: input.limit,
      categoryId: input.categoryId,
      tagIds: input.tagIds,
    });
  }

  /**
   * 点赞文章
   */
  @Mutation(() => Post, { description: '点赞文章' })
  async likePost(
    @Args('postId', { type: () => ID }) postId: string,
    @Context() context: any,
  ): Promise<Post> {
    const userId = context.req?.user?.id || context.req?.userId;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能点赞文章');
    }

    return this.postService.likePost(postId, userId);
  }

  /**
   * 取消点赞文章
   */
  @Mutation(() => Post, { description: '取消点赞文章' })
  async unlikePost(
    @Args('postId', { type: () => ID }) postId: string,
    @Context() context: any,
  ): Promise<Post> {
    const userId = context.req?.user?.id || context.req?.userId;
    
    if (!userId) {
      throw new UnauthorizedException('需要登录才能取消点赞');
    }

    return this.postService.unlikePost(postId, userId);
  }

  /**
   * 检查用户是否点赞了文章
   */
  @Query(() => Boolean, { description: '检查用户是否点赞了文章' })
  async hasUserLikedPost(
    @Args('postId', { type: () => ID }) postId: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req?.user?.id || context.req?.userId;
    
    if (!userId) {
      return false;
    }

    return this.postService.hasUserLikedPost(postId, userId);
  }

  /**
   * 获取相关文章推荐
   */
  @Query(() => [Post], { description: '获取相关文章推荐' })
  async relatedPosts(
    @Args('postId', { type: () => ID }) postId: string,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ): Promise<Post[]> {
    return this.postService.getRelatedPosts(postId, limit);
  }

  /**
   * 字段解析器：用户是否点赞了此文章
   */
  @ResolveField(() => Boolean, { nullable: true })
  async isLiked(
    @Parent() post: Post,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req?.user?.id || context.req?.userId;
    
    if (!userId) {
      return false;
    }

    return this.postService.hasUserLikedPost(post.id, userId);
  }
}
