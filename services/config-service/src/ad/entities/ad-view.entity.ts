import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class AdView {
  @Field(() => ID)
  id: string;

  @Field(() => ID, { nullable: true, description: '用户ID（游客为空）' })
  userId?: string;

  @Field(() => ID, { description: '广告位ID' })
  adSlotId: string;

  @Field(() => ID, { nullable: true, description: '关联的资源ID' })
  resourceId?: string;

  @Field(() => Int, { description: '观看时长（秒）' })
  viewDuration: number;

  @Field({ description: '是否看完' })
  isCompleted: boolean;

  @Field({ description: '是否已发放奖励' })
  rewardGranted: boolean;

  @Field({ nullable: true, description: 'IP地址' })
  ipAddress?: string;

  @Field({ nullable: true, description: '用户代理' })
  userAgent?: string;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class AdRewardConfig {
  @Field(() => ID)
  id: string;

  @Field({ description: '配置名称' })
  name: string;

  @Field(() => Int, { description: '需要观看的时长（秒）' })
  requiredDuration: number;

  @Field(() => Int, { description: '每日观看上限' })
  dailyLimit: number;

  @Field(() => Int, { description: '观看间隔（秒）' })
  cooldownSeconds: number;

  @Field({ description: '是否启用' })
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@ObjectType()
export class AdViewStats {
  @Field(() => Int, { description: '总观看次数' })
  totalViews: number;

  @Field(() => Int, { description: '完成观看次数' })
  completedViews: number;

  @Field(() => Int, { description: '奖励发放次数' })
  rewardsGranted: number;

  @Field(() => Int, { description: '今日观看次数' })
  todayViews: number;

  @Field(() => Int, { description: '今日剩余次数' })
  remainingToday: number;
}
