import { InputType, Field, Float } from '@nestjs/graphql';
import { IsNumber, IsEnum, IsOptional, IsString, Min } from 'class-validator';
import { PaymentMethod } from '../../../node_modules/.prisma/monetization-client';
import { GraphQLJSON } from 'graphql-type-json';

@InputType()
export class CreateOrderInput {
  @Field(() => Float)
  @IsNumber()
  @Min(0.01, { message: '订单金额必须大于 0.01' })
  amount!: number;

  @Field(() => PaymentMethod)
  @IsEnum(PaymentMethod, { message: '无效的支付方式' })
  paymentMethod!: PaymentMethod;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  metadata?: any;
}
