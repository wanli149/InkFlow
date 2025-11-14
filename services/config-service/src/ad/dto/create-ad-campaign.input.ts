import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

@InputType()
export class CreateAdCampaignInput {
  @Field(() => String, { description: '广告位 ID' })
  @IsString()
  @IsNotEmpty()
  slotId!: string;

  @Field(() => String, { description: '活动名称' })
  @IsString()
  @IsNotEmpty()
  campaignName!: string;

  @Field(() => String, { nullable: true, description: '开始日期' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @Field(() => String, { nullable: true, description: '结束日期' })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
