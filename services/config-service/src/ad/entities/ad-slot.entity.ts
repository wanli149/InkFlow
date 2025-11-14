import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class AdSlot {
  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: '广告位 ID' })
  slotId!: string;

  @Field(() => String, { description: '广告位名称' })
  name!: string;

  @Field(() => String, { nullable: true, description: '广告代码' })
  adCode?: string | null;

  @Field(() => Boolean, { description: '是否激活' })
  isActive!: boolean;

  @Field(() => Date, { description: '创建时间' })
  createdAt!: Date;

  @Field(() => Date, { description: '更新时间' })
  updatedAt!: Date;
}

@ObjectType()
export class AdCampaign {
  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: '广告位 ID' })
  slotId!: string;

  @Field(() => AdSlot, { nullable: true, description: '关联的广告位' })
  adSlot?: AdSlot | null;

  @Field(() => String, { description: '活动名称' })
  campaignName!: string;

  @Field(() => Date, { nullable: true, description: '开始日期' })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true, description: '结束日期' })
  endDate?: Date | null;

  @Field(() => Number, { description: '点击次数' })
  clickCount!: number;

  @Field(() => Number, { description: '展示次数' })
  impressionCount!: number;

  @Field(() => Date, { description: '创建时间' })
  createdAt!: Date;
}
