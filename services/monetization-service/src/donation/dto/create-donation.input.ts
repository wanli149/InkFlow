import { InputType, Field, ID, Float } from '@nestjs/graphql';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { PaymentMethod } from '../../order/entities/order.entity';

@InputType()
export class CreateDonationInput {
  @Field(() => ID)
  postId!: string;

  @Field(() => Float)
  @IsNumber()
  @Min(1)
  @Max(10000)
  amount!: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  message?: string;

  @Field(() => PaymentMethod)
  paymentMethod!: PaymentMethod;
}
