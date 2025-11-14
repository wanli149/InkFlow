import { ObjectType, Field, Int } from '@nestjs/graphql';
import { InviteRecordEntity } from './invite-record.entity';

@ObjectType()
export class InviteRecordList {
  @Field(() => [InviteRecordEntity], { description: '邀请记录列表' })
  records: InviteRecordEntity[];

  @Field(() => Int, { description: '总记录数' })
  total: number;

  @Field(() => Boolean, { description: '是否还有更多记录' })
  hasMore: boolean;
}
