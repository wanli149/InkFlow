import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class SignInDay {
  @Field(() => Date, { description: '签到日期' })
  date: Date;

  @Field(() => Int, { description: '获得的积分' })
  pointsEarned: number;

  @Field(() => Int, { description: '连续签到天数' })
  consecutiveDays: number;
}

@ObjectType()
export class MonthlyCalendar {
  @Field(() => Int, { description: '年份' })
  year: number;

  @Field(() => Int, { description: '月份' })
  month: number;

  @Field(() => [SignInDay], { description: '签到日期列表' })
  signInDays: SignInDay[];

  @Field(() => Int, { description: '本月签到总天数' })
  totalDays: number;
}
