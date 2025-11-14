import { ObjectType, Field, Int, registerEnumType, Directive } from '@nestjs/graphql';
import { PointsTransactionType } from '@inkflow/shared-types';

// 注册枚举类型
registerEnumType(PointsTransactionType, {
  name: 'PointsTransactionType',
  description: '积分交易类型',
});

@ObjectType()
@Directive('@shareable')
export class PointsTransactionEntity {
  @Field(() => String, { description: '交易ID' })
  id: string;

  @Field(() => String, { description: '用户ID' })
  userId: string;

  @Field(() => PointsTransactionType, { description: '交易类型' })
  type: PointsTransactionType;

  @Field(() => Int, { description: '积分变动数量（正数为增加，负数为减少）' })
  amount: number;

  @Field(() => Int, { description: '交易后余额' })
  balance: number;

  @Field(() => String, { description: '交易原因' })
  reason: string;

  @Field(() => String, { nullable: true, description: '关联订单ID' })
  relatedOrderId?: string;

  @Field(() => Date, { description: '创建时间' })
  createdAt: Date;
}
