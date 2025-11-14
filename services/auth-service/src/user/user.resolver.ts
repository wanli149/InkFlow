import { Resolver, Query, Args, ID, ResolveReference } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { UserStats } from './entities/user-stats.entity';
import { NotFoundException } from '@nestjs/common';

@Resolver(() => User)
export class UserResolver {
  constructor(private userService: UserService) {}

  @Query(() => User, { nullable: true })
  async user(@Args('id', { type: () => ID }) id: string): Promise<User | null> {
    return this.userService.findById(id);
  }

  @Query(() => [User])
  async users(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Query(() => [User], { 
    description: '批量查询用户（用于 DataLoader 优化）' 
  })
  async usersByIds(
    @Args('ids', { type: () => [ID] }) ids: string[]
  ): Promise<(User | null)[]> {
    return this.userService.findByIds(ids);
  }

  @Query(() => UserStats, { description: '获取用户统计数据' })
  async userStats(): Promise<UserStats> {
    return this.userService.getUserStats();
  }

  @ResolveReference()
  async resolveReference(reference: { __typename: string; id: string }): Promise<User> {
    const user = await this.userService.findById(reference.id);
    if (!user) {
      throw new NotFoundException(`User with ID ${reference.id} not found`);
    }
    return user;
  }
}
