import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class SignInRecordEntity {
  @Field(() => String, { description: '签到记录ID' })
  id: string;

  @Field(() => String, { description: '用户ID' })
  userId: string;

  @Field(() => Date, { description: '签到日期' })
  signInDate: Date;

  @Field(() => Int, { description: '获得的积分' })
  pointsEarned: number;

  @Field(() => Int, { description: '连续签到天数' })
  consecutiveDays: number;

  @Field(() => Date, { description: '创建时间' })
  createdAt: Date;
}
