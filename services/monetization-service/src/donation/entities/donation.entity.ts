import { ObjectType, Field, ID, Float, registerEnumType } from '@nestjs/graphql';
import { PaymentMethod } from '../../order/entities/order.entity';

export enum DonationStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

registerEnumType(DonationStatus, {
  name: 'DonationStatus',
  description: '打赏状态',
});

@ObjectType()
export class Donation {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  postId!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => Float)
  amount!: number;

  @Field(() => String, { nullable: true })
  message?: string | null;

  @Field(() => DonationStatus)
  status!: DonationStatus;

  @Field(() => PaymentMethod)
  paymentMethod!: PaymentMethod;

  @Field(() => String, { nullable: true })
  transactionId?: string | null;

  @Field(() => String, { nullable: true })
  externalOrderId?: string | null;

  @Field(() => String, { nullable: true })
  paymentUrl?: string | null;

  @Field(() => String, { nullable: true })
  qrCodeUrl?: string | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
