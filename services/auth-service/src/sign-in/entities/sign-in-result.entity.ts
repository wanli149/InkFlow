import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class SignInResult {
  @Field(() => Boolean, { description: '签到是否成功' })
  success: boolean;

  @Field(() => Int, { description: '获得的积分' })
  pointsEarned: number;

  @Field(() => Int, { description: '连续签到天数' })
  consecutiveDays: number;

  @Field(() => String, { description: '提示信息' })
  message: string;
}
