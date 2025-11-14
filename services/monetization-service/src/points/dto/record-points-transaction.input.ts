import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsInt, IsEnum, IsOptional } from 'class-validator';
import { PointsTransactionType } from '@inkflow/shared-types';

@InputType()
export class RecordPointsTransactionInput {
  @Field(() => String, { description: '用户ID' })
  @IsString()
  userId: string;

  @Field(() => String, { description: '交易类型' })
  @IsEnum(PointsTransactionType)
  type: PointsTransactionType;

  @Field(() => Int, { description: '积分变动数量（正数为增加，负数为减少）' })
  @IsInt()
  amount: number;

  @Field(() => Int, { description: '交易后余额' })
  @IsInt()
  balance: number;

  @Field(() => String, { description: '交易原因' })
  @IsString()
  reason: string;

  @Field(() => String, { nullable: true, description: '关联订单ID' })
  @IsString()
  @IsOptional()
  relatedOrderId?: string;
}
