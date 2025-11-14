import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class InviteInfo {
  @Field(() => String, { description: '邀请码' })
  inviteCode: string;

  @Field(() => String, { description: '邀请链接' })
  inviteUrl: string;

  @Field(() => Int, { description: '总邀请人数' })
  totalInvites: number;

  @Field(() => Int, { description: '已注册人数' })
  registeredInvites: number;

  @Field(() => Int, { description: '已付费人数' })
  paidInvites: number;

  @Field(() => Int, { description: '获得的总奖励积分' })
  totalRewards: number;
}
