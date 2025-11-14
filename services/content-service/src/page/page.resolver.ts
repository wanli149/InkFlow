import { Resolver, Query, Mutation, Args, ID, Int, Context } from '@nestjs/graphql';
import { PageService } from './page.service';
import { Page } from './entities/page.entity';
import { CreatePageInput } from './dto/create-page.input';
import { UpdatePageInput } from './dto/update-page.input';
import { PageFilterInput } from './dto/page-filter.input';
import { PageOrderUpdateInput } from './dto/page-order.input';
import { UnauthorizedException } from '@nestjs/common';

@Resolver(() => Page)
export class PageResolver {
  constructor(private pageService: PageService) {}

  @Mutation(() => Page, { description: '创建页面' })
  async createPage(
    @Args('input') input: CreatePageInput,
    @Context() context: any,
  ): Promise<any> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.createPage(input, userId);
  }

  @Mutation(() => Page, { description: '更新页面' })
  async updatePage(
    @Args('input') input: UpdatePageInput,
    @Context() context: any,
  ): Promise<any> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.updatePage(input, userId);
  }

  @Mutation(() => Boolean, { description: '删除页面' })
  async deletePage(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.deletePage(id, userId);
  }

  @Mutation(() => Int, { description: '批量删除页面' })
  async deletePages(
    @Args('ids', { type: () => [ID] }) ids: string[],
    @Context() context: any,
  ): Promise<number> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.deletePages(ids, userId);
  }

  @Query(() => [Page], { description: '获取页面列表' })
  async pages(
    @Args('filter', { type: () => PageFilterInput, nullable: true }) filter?: PageFilterInput,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 }) limit?: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset?: number,
  ): Promise<any[]> {
    const result = await this.pageService.getPages(filter, limit, offset);
    return result.pages;
  }

  @Query(() => Int, { description: '获取页面总数' })
  async pagesCount(
    @Args('filter', { type: () => PageFilterInput, nullable: true }) filter?: PageFilterInput,
  ): Promise<number> {
    const result = await this.pageService.getPages(filter, 0, 0);
    return result.total;
  }

  @Query(() => Page, { nullable: true, description: '根据ID获取页面' })
  async page(
    @Args('id', { type: () => ID, nullable: true }) id?: string,
    @Args('slug', { type: () => String, nullable: true }) slug?: string,
  ): Promise<any | null> {
    if (id) {
      return this.pageService.getPageById(id);
    }
    if (slug) {
      return this.pageService.getPageBySlug(slug);
    }
    return null;
  }

  @Query(() => [Page], { description: '获取页面树形结构（用于导航）' })
  async pageTree(): Promise<any[]> {
    return this.pageService.getPageTree();
  }

  @Mutation(() => Page, { description: '发布页面' })
  async publishPage(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<any> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.publishPage(id, userId);
  }

  @Mutation(() => Page, { description: '复制页面' })
  async duplicatePage(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: any,
  ): Promise<any> {
    const userId = context.user?.id;
    if (!userId) throw new UnauthorizedException('请先登录');

    return this.pageService.duplicatePage(id, userId);
  }

  @Mutation(() => Boolean, { description: '更新页面排序' })
  async updatePageOrder(
    @Args('updates', { type: () => [PageOrderUpdateInput] }) updates: PageOrderUpdateInput[],
  ): Promise<boolean> {
    return this.pageService.updatePageOrder(updates);
  }
}
