import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsEnum } from 'class-validator';

export enum AdEventType {
  IMPRESSION = 'IMPRESSION',
  CLICK = 'CLICK',
}

@InputType()
export class TrackAdEventInput {
  @Field(() => String, { description: '广告活动 ID' })
  @IsString()
  @IsNotEmpty()
  campaignId!: string;

  @Field(() => String, { description: '事件类型' })
  @IsEnum(AdEventType)
  @IsNotEmpty()
  eventType!: AdEventType;
}
