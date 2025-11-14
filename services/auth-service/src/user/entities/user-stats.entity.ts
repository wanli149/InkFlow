import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UserStats {
  @Field(() => Int, { description: '总用户数' })
  totalUsers!: number;

  @Field(() => Int, { description: '付费会员数' })
  paidMembers!: number;

  @Field(() => Int, { description: '本月新增用户' })
  newUsersThisMonth!: number;

  @Field(() => Int, { description: '活跃订阅数' })
  activeSubscriptions!: number;
}
