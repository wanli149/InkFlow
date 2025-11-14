import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UseInviteCodeResult {
  @Field(() => Boolean, { description: '是否成功' })
  success: boolean;

  @Field(() => Int, { description: '邀请人获得的奖励积分' })
  inviterReward: number;

  @Field(() => Int, { description: '被邀请人获得的奖励积分' })
  inviteeReward: number;
}
