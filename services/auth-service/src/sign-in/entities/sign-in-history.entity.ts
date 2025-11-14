import { ObjectType, Field, Int } from '@nestjs/graphql';
import { SignInRecordEntity } from './sign-in-record.entity';

@ObjectType()
export class SignInHistory {
  @Field(() => [SignInRecordEntity], { description: '签到记录列表' })
  records: SignInRecordEntity[];

  @Field(() => Int, { description: '总记录数' })
  total: number;

  @Field(() => Boolean, { description: '是否还有更多记录' })
  hasMore: boolean;
}
