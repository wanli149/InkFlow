import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { IsOptional, IsBoolean } from 'class-validator';
import { CreateAdRewardConfigInput } from './create-ad-reward-config.input';

@InputType()
export class UpdateAdRewardConfigInput extends PartialType(CreateAdRewardConfigInput) {
  @Field({ nullable: true, description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
