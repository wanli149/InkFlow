import { ObjectType, Field, Int } from '@nestjs/graphql';
import { PointsTransactionEntity } from './points-transaction.entity';

@ObjectType()
export class PointsTransactionHistory {
  @Field(() => [PointsTransactionEntity], { description: '积分交易记录列表' })
  transactions: PointsTransactionEntity[];

  @Field(() => Int, { description: '总记录数' })
  total: number;

  @Field(() => Boolean, { description: '是否还有更多记录' })
  hasMore: boolean;
}
