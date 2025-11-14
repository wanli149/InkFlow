import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

@InputType()
export class CreateAdRewardConfigInput {
  @Field({ description: '配置名称' })
  @IsNotEmpty()
  name: string;

  @Field(() => Int, { description: '需要观看的时长（秒）' })
  @IsNumber()
  @Min(1)
  requiredDuration: number;

  @Field(() => Int, { description: '每日观看上限' })
  @IsNumber()
  @Min(1)
  dailyLimit: number;

  @Field(() => Int, { defaultValue: 60, description: '观看间隔（秒）' })
  @IsNumber()
  @Min(0)
  cooldownSeconds: number;
}
