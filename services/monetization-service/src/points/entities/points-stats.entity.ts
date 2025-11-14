import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class PointsByTypeEntity {
  @Field(() => String, { description: '积分类型' })
  type: string;

  @Field(() => Int, { description: '积分数量' })
  amount: number;
}

@ObjectType()
export class PointsStatsEntity {
  @Field(() => Int, { description: '累计获得积分' })
  totalEarned: number;

  @Field(() => Int, { description: '累计消耗积分' })
  totalSpent: number;

  @Field(() => [PointsByTypeEntity], { description: '按类型统计' })
  byType: PointsByTypeEntity[];
}
