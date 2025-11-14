import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { InviteService } from './invite.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { InviteInfo } from './entities/invite-info.entity';
import { InviteRecordList } from './entities/invite-record-list.entity';
import { UseInviteCodeResult } from './entities/use-invite-code-result.entity';
import { InviteRewardConfigEntity } from './entities/invite-reward-config.entity';
import { UpsertInviteRewardConfigInput } from './dto/upsert-invite-reward-config.input';

@Resolver()
export class InviteResolver {
  constructor(private inviteService: InviteService) {}

  @Query(() => InviteInfo, { description: '获取我的邀请信息' })
  @UseGuards(AuthGuard)
  async myInviteInfo(@CurrentUser() user: any): Promise<InviteInfo> {
    return await this.inviteService.getInviteInfo(user.id);
  }

  @Query(() => InviteRecordList, { description: '获取我的邀请记录' })
  @UseGuards(AuthGuard)
  async myInviteRecords(
    @CurrentUser() user: any,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 })
    limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 })
    offset: number,
  ): Promise<InviteRecordList> {
    return await this.inviteService.getInviteRecords(user.id, limit, offset);
  }

  @Mutation(() => UseInviteCodeResult, { description: '使用邀请码' })
  @UseGuards(AuthGuard)
  async useInviteCode(
    @CurrentUser() user: any,
    @Args('inviteCode') inviteCode: string,
  ): Promise<UseInviteCodeResult> {
    return await this.inviteService.useInviteCode(user.id, inviteCode);
  }

  @Query(() => InviteRewardConfigEntity, { description: '获取邀请奖励配置' })
  async inviteRewardConfig(): Promise<InviteRewardConfigEntity> {
    return await this.inviteService.getInviteRewardConfig();
  }

  @Mutation(() => InviteRewardConfigEntity, {
    description: '创建或更新邀请奖励配置（管理员）',
  })
  @UseGuards(AuthGuard)
  async upsertInviteRewardConfig(
    @CurrentUser() admin: any,
    @Args('input') input: UpsertInviteRewardConfigInput,
  ): Promise<InviteRewardConfigEntity> {
    // TODO: 添加管理员权限检查
    return await this.inviteService.upsertInviteRewardConfig(input);
  }
}
