import { ObjectType, Field, Float } from '@nestjs/graphql';

@ObjectType()
export class PointsExchangeConfigEntity {
  @Field(() => Float, { description: '兑换比例（1积分 = X元）' })
  exchangeRate: number;
}
