import { ObjectType, Field, ID, Float, registerEnumType } from '@nestjs/graphql';
import { OrderStatus, PaymentMethod } from '../../../node_modules/.prisma/monetization-client';
import { GraphQLJSON } from 'graphql-type-json';

// 导出枚举供其他模块使用
export { OrderStatus, PaymentMethod };

// 注册枚举类型
registerEnumType(OrderStatus, {
  name: 'OrderStatus',
  description: '订单状态',
});

registerEnumType(PaymentMethod, {
  name: 'PaymentMethod',
  description: '支付方式',
});

@ObjectType()
export class Order {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field(() => Float)
  amount!: number;

  @Field(() => OrderStatus)
  status!: OrderStatus;

  @Field(() => PaymentMethod)
  paymentMethod!: PaymentMethod;

  @Field({ nullable: true })
  paymentUrl?: string;

  @Field({ nullable: true })
  externalOrderId?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  metadata?: any;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class OrderStats {
  @Field()
  total!: number;

  @Field()
  paid!: number;

  @Field()
  pending!: number;

  @Field(() => Float)
  totalAmount!: number;
}
