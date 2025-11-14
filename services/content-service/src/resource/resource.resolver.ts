import { Resolver, Query, Mutation, Args, ID, Int } from '@nestjs/graphql';
import { ResourceService } from './resource.service';
import { ResourceLink } from './entities/resource-link.entity';
import { CreateResourceLinkInput } from './dto/create-resource-link.input';
import { UpdateResourceLinkInput } from './dto/update-resource-link.input';
import { ResourceLinkStatus } from '.prisma/content-client';

@Resolver(() => ResourceLink)
export class ResourceResolver {
  constructor(private readonly resourceService: ResourceService) {}

  @Mutation(() => ResourceLink, { description: '创建资源链接' })
  async createResourceLink(
    @Args('input') input: CreateResourceLinkInput,
  ): Promise<ResourceLink> {
    return await this.resourceService.createResourceLink(input);
  }

  @Mutation(() => ResourceLink, { description: '更新资源链接' })
  async updateResourceLink(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateResourceLinkInput,
  ): Promise<ResourceLink> {
    return await this.resourceService.updateResourceLink(id, input);
  }

  @Mutation(() => Boolean, { description: '删除资源链接' })
  async deleteResourceLink(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return await this.resourceService.deleteResourceLink(id);
  }

  @Query(() => ResourceLink, { description: '获取单个资源链接' })
  async resourceLink(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<ResourceLink> {
    return await this.resourceService.getResourceLink(id);
  }

  @Query(() => [ResourceLink], { description: '获取文章的所有资源链接' })
  async postResourceLinks(
    @Args('postId', { type: () => ID }) postId: string,
  ): Promise<ResourceLink[]> {
    return await this.resourceService.getPostResourceLinks(postId);
  }

  @Query(() => ResourceLinksResult, { description: '获取所有资源链接（管理后台）' })
  async allResourceLinks(
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 }) limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset: number,
    @Args('platform', { nullable: true }) platform?: string,
    @Args('linkStatus', { type: () => String, nullable: true }) linkStatus?: ResourceLinkStatus,
  ) {
    return await this.resourceService.getAllResourceLinks(limit, offset, platform, linkStatus);
  }

  @Mutation(() => ResourceLink, { description: '检查链接状态' })
  async checkResourceLinkStatus(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<ResourceLink> {
    return await this.resourceService.checkLinkStatus(id);
  }

  @Mutation(() => ResourceLink, { description: '更新链接状态' })
  async updateResourceLinkStatus(
    @Args('id', { type: () => ID }) id: string,
    @Args('status', { type: () => String }) status: ResourceLinkStatus,
  ): Promise<ResourceLink> {
    return await this.resourceService.updateLinkStatus(id, status);
  }
}

// 资源链接列表结果类型
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
class ResourceLinksResult {
  @Field(() => [ResourceLink])
  resources: ResourceLink[];

  @Field(() => Int)
  total: number;

  @Field()
  hasMore: boolean;
}
