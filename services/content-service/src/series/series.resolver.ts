import { Resolver, Query, Mutation, Args, ID, Context } from '@nestjs/graphql';
import { SeriesService } from './series.service';
import { PostSeries } from './entities/post-series.entity';
import { CreateSeriesInput } from './dto/create-series.input';
import { UpdateSeriesInput } from './dto/update-series.input';
import { AddPostToSeriesInput } from './dto/add-post-to-series.input';
import { UnauthorizedException } from '@nestjs/common';

@Resolver(() => PostSeries)
export class SeriesResolver {
  constructor(private seriesService: SeriesService) {}

  @Query(() => [PostSeries], { description: '获取所有系列' })
  async postSeriesList(
    @Args('authorId', { type: () => ID, nullable: true }) authorId?: string,
  ): Promise<PostSeries[]> {
    return this.seriesService.findAll(authorId);
  }

  @Query(() => PostSeries, { nullable: true, description: '根据 ID 获取系列' })
  async postSeries(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<PostSeries | null> {
    return this.seriesService.findById(id);
  }

  @Query(() => PostSeries, { nullable: true, description: '根据 slug 获取系列' })
  async postSeriesBySlug(
    @Args('slug') slug: string,
  ): Promise<PostSeries | null> {
    return this.seriesService.findBySlug(slug);
  }

  @Query(() => PostSeries, { nullable: true, description: '获取文章所属的系列' })
  async seriesByPostId(
    @Args('postId', { type: () => ID }) postId: string,
  ): Promise<PostSeries | null> {
    return this.seriesService.getSeriesByPostId(postId);
  }

  @Mutation(() => PostSeries, { description: '创建系列' })
  async createPostSeries(
    @Args('input') input: CreateSeriesInput,
    @Context() context: any,
  ): Promise<PostSeries> {
    const userId = context.req?.user?.id || context.req?.userId;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能创建系列');
    }

    return this.seriesService.create(input, userId);
  }

  @Mutation(() => PostSeries, { description: '更新系列' })
  async updatePostSeries(
    @Args('input') input: UpdateSeriesInput,
    @Context() context: any,
  ): Promise<PostSeries> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能更新系列');
    }

    return this.seriesService.update(input, userId, userRole);
  }

  @Mutation(() => Boolean, { description: '删除系列' })
  async deletePostSeries(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能删除系列');
    }

    return this.seriesService.delete(id, userId, userRole);
  }

  @Mutation(() => PostSeries, { description: '添加文章到系列' })
  async addPostToSeries(
    @Args('input') input: AddPostToSeriesInput,
    @Context() context: any,
  ): Promise<PostSeries> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能编辑系列');
    }

    return this.seriesService.addPostToSeries(input, userId, userRole);
  }

  @Mutation(() => PostSeries, { description: '从系列中移除文章' })
  async removePostFromSeries(
    @Args('seriesId', { type: () => ID }) seriesId: string,
    @Args('postId', { type: () => ID }) postId: string,
    @Context() context: any,
  ): Promise<PostSeries> {
    const userId = context.req?.user?.id || context.req?.userId;
    const userRole = context.req?.user?.role;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能编辑系列');
    }

    return this.seriesService.removePostFromSeries(seriesId, postId, userId, userRole);
  }
}
