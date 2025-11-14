import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

@InputType()
export class CompleteAdViewInput {
  @Field(() => ID, { description: '广告观看记录ID' })
  @IsNotEmpty()
  adViewId: string;

  @Field(() => Int, { description: '实际观看时长（秒）' })
  @IsNumber()
  @Min(0)
  duration: number;
}
