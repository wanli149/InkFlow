import { InputType, Field, Float, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsBoolean, IsNumber, Min } from 'class-validator';

@InputType()
export class CreateResourceLinkInput {
  @Field()
  @IsNotEmpty()
  postId: string;

  @Field()
  @IsNotEmpty()
  title: string;

  @Field({ nullable: true })
  @IsOptional()
  description?: string;

  @Field({ description: '网盘平台：BAIDU | ALIYUN | LANZOU | 123PAN | QUARK 等' })
  @IsNotEmpty()
  platform: string;

  @Field({ description: '网盘分享链接' })
  @IsNotEmpty()
  url: string;

  @Field({ nullable: true, description: '提取码' })
  @IsOptional()
  password?: string;

  @Field({ nullable: true, description: '文件大小' })
  @IsOptional()
  fileSize?: string;

  @Field({ nullable: true, description: '文件类型' })
  @IsOptional()
  fileType?: string;

  @Field({ defaultValue: false, description: '是否免费' })
  @IsBoolean()
  isFree: boolean;

  @Field({ defaultValue: false, description: '免费资源是否需要看广告' })
  @IsBoolean()
  requireAd: boolean;

  @Field({ defaultValue: true, description: '已购用户再次查看是否需要看广告' })
  @IsBoolean()
  requireAdForRepeat: boolean;

  @Field(() => Float, { nullable: true, description: '直接付款价格（元）' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  directPrice?: number;

  @Field(() => Int, { nullable: true, description: '积分价格' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pointsPrice?: number;

  @Field(() => Int, { defaultValue: 5, description: '每日查看次数限制' })
  @IsNumber()
  @Min(1)
  dailyViewLimit: number;
}
