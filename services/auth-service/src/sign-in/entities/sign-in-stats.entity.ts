import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class SignInStats {
  @Field(() => Int, { description: '连续签到天数' })
  consecutiveDays: number;

  @Field(() => Int, { description: '总签到天数' })
  totalSignIns: number;

  @Field(() => Int, { description: '本月签到天数' })
  monthlySignIns: number;

  @Field(() => Int, { description: '签到获得的总积分' })
  totalPointsEarned: number;

  @Field(() => Date, { nullable: true, description: '最后签到时间' })
  lastSignInAt?: Date;

  @Field(() => Boolean, { description: '今天是否可以签到' })
  canSignInToday: boolean;

  @Field(() => Int, { description: '下次签到可获得的积分' })
  nextReward: number;
}
