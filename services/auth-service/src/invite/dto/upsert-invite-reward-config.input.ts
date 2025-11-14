import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsInt, Min } from 'class-validator';

@InputType()
export class UpsertInviteRewardConfigInput {
  @Field(() => String, { description: '配置名称' })
  @IsString()
  name: string;

  @Field(() => Int, { description: '邀请人：好友注册奖励（积分）' })
  @IsInt()
  @Min(0)
  registerReward: number;

  @Field(() => Int, { description: '邀请人：好友首次付费奖励（积分）' })
  @IsInt()
  @Min(0)
  firstPayReward: number;

  @Field(() => Int, { description: '被邀请人：注册奖励（积分）' })
  @IsInt()
  @Min(0)
  inviteeRegisterReward: number;

  @Field(() => Int, { description: '被邀请人：首次付费奖励（积分）' })
  @IsInt()
  @Min(0)
  inviteeFirstPayReward: number;
}
