import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class PointsByType {
  @Field(() => String, { description: '积分类型' })
  type: string;

  @Field(() => Int, { description: '积分数量' })
  amount: number;
}

@ObjectType()
export class PointsStats {
  @Field(() => Int, { description: '当前积分' })
  currentPoints: number;

  @Field(() => Int, { description: '累计获得积分' })
  totalEarned: number;

  @Field(() => Int, { description: '累计消耗积分' })
  totalSpent: number;

  @Field(() => [PointsByType], {
    description: '按类型统计获得的积分（详细统计请调用 Monetization Service）',
    nullable: true,
  })
  earnedByType?: PointsByType[];

  @Field(() => [PointsByType], {
    description: '按类型统计消耗的积分（详细统计请调用 Monetization Service）',
    nullable: true,
  })
  spentByType?: PointsByType[];
}
