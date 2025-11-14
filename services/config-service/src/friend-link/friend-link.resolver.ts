import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { FriendLinkService } from './friend-link.service';
import { FriendLink } from './entities/friend-link.entity';
import { CreateFriendLinkInput } from './dto/create-friend-link.input';
import { UpdateFriendLinkInput } from './dto/update-friend-link.input';
import { RequireRoles, RolesGuard } from '@inkflow/shared-utils';

@Resolver(() => FriendLink)
export class FriendLinkResolver {
  constructor(private friendLinkService: FriendLinkService) {}

  @Query(() => [FriendLink], { description: '获取所有友情链接' })
  async friendLinks(
    @Args('activeOnly', { type: () => Boolean, defaultValue: true }) activeOnly: boolean,
  ): Promise<FriendLink[]> {
    return this.friendLinkService.findAll(activeOnly);
  }

  @Query(() => FriendLink, { nullable: true, description: '根据 ID 获取友情链接' })
  async friendLink(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<FriendLink | null> {
    return this.friendLinkService.findById(id);
  }

  @Mutation(() => FriendLink, { description: '创建友情链接' })
  @UseGuards(RolesGuard)
  @RequireRoles('ADMIN', 'SUPER_ADMIN')
  async createFriendLink(
    @Args('input') input: CreateFriendLinkInput,
  ): Promise<FriendLink> {
    return this.friendLinkService.create(input);
  }

  @Mutation(() => FriendLink, { description: '更新友情链接' })
  @UseGuards(RolesGuard)
  @RequireRoles('ADMIN', 'SUPER_ADMIN')
  async updateFriendLink(
    @Args('input') input: UpdateFriendLinkInput,
  ): Promise<FriendLink> {
    return this.friendLinkService.update(input);
  }

  @Mutation(() => Boolean, { description: '删除友情链接' })
  @UseGuards(RolesGuard)
  @RequireRoles('ADMIN', 'SUPER_ADMIN')
  async deleteFriendLink(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.friendLinkService.delete(id);
  }

  @Mutation(() => FriendLink, { description: '切换友情链接状态' })
  @UseGuards(RolesGuard)
  @RequireRoles('ADMIN', 'SUPER_ADMIN')
  async toggleFriendLinkActive(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<FriendLink> {
    return this.friendLinkService.toggleActive(id);
  }
}
