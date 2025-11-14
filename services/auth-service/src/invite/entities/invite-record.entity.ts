import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';

// 邀请状态枚举
export enum InviteStatus {
  PENDING = 'PENDING',
  REGISTERED = 'REGISTERED',
  PAID = 'PAID',
}

registerEnumType(InviteStatus, {
  name: 'InviteStatus',
  description: '邀请状态',
});

@ObjectType()
export class InviteeInfo {
  @Field(() => String, { description: '用户ID' })
  id: string;

  @Field(() => String, { description: '用户名' })
  username: string;

  @Field(() => String, { nullable: true, description: '显示名称' })
  displayName?: string;

  @Field(() => String, { nullable: true, description: '头像' })
  avatar?: string;

  @Field(() => Date, { description: '注册时间' })
  createdAt: Date;
}

@ObjectType()
export class InviteRecordEntity {
  @Field(() => String, { description: '邀请记录ID' })
  id: string;

  @Field(() => String, { description: '邀请人ID' })
  inviterId: string;

  @Field(() => String, { description: '被邀请人ID' })
  inviteeId: string;

  @Field(() => InviteeInfo, { description: '被邀请人信息' })
  invitee: InviteeInfo;

  @Field(() => InviteStatus, { description: '邀请状态' })
  status: InviteStatus;

  @Field(() => Int, { description: '奖励积分' })
  rewardPoints: number;

  @Field(() => Date, { description: '创建时间' })
  createdAt: Date;

  @Field(() => Date, { description: '更新时间' })
  updatedAt: Date;
}
