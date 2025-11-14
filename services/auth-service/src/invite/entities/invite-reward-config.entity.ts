import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class InviteRewardConfigEntity {
  @Field(() => String, { nullable: true, description: '配置ID' })
  id?: string;

  @Field(() => String, { nullable: true, description: '配置名称' })
  name?: string;

  @Field(() => Int, { description: '邀请人：好友注册奖励（积分）' })
  registerReward: number;

  @Field(() => Int, { description: '邀请人：好友首次付费奖励（积分）' })
  firstPayReward: number;

  @Field(() => Int, { description: '被邀请人：注册奖励（积分）' })
  inviteeRegisterReward: number;

  @Field(() => Int, { description: '被邀请人：首次付费奖励（积分）' })
  inviteeFirstPayReward: number;

  @Field(() => Boolean, { nullable: true, description: '是否启用' })
  isActive?: boolean;

  @Field(() => Date, { nullable: true, description: '创建时间' })
  createdAt?: Date;

  @Field(() => Date, { nullable: true, description: '更新时间' })
  updatedAt?: Date;
}
