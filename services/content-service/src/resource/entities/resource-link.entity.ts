import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';
import { ResourceLinkStatus } from '.prisma/content-client';

@ObjectType()
export class ResourceLink {
  @Field(() => ID)
  id: string;

  @Field(() => ID)
  postId: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ description: '网盘平台' })
  platform: string;

  @Field({ description: '网盘分享链接' })
  url: string;

  @Field({ nullable: true, description: '提取码' })
  password?: string;

  @Field({ nullable: true, description: '文件大小' })
  fileSize?: string;

  @Field({ nullable: true, description: '文件类型' })
  fileType?: string;

  @Field(() => String, { description: '链接状态' })
  linkStatus: ResourceLinkStatus;

  @Field({ nullable: true, description: '最后检测时间' })
  lastCheckedAt?: Date;

  @Field({ description: '是否免费' })
  isFree: boolean;

  @Field({ description: '免费资源是否需要看广告' })
  requireAd: boolean;

  @Field({ description: '已购用户再次查看是否需要看广告' })
  requireAdForRepeat: boolean;

  @Field(() => Float, { nullable: true, description: '直接付款价格（元）' })
  directPrice?: number;

  @Field(() => Int, { nullable: true, description: '积分价格' })
  pointsPrice?: number;

  @Field(() => Int, { description: '每日查看次数限制' })
  dailyViewLimit: number;

  @Field(() => Int, { description: '查看次数' })
  viewCount: number;

  @Field(() => Int, { description: '获取链接次数' })
  accessCount: number;

  @Field(() => Float, { description: '总收入' })
  revenue: number;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
