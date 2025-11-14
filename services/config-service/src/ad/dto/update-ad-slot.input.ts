import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

@InputType()
export class UpdateAdSlotInput {
  @Field(() => String, { nullable: true, description: '广告位名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @Field(() => String, { nullable: true, description: '广告代码' })
  @IsString()
  @IsOptional()
  adCode?: string;

  @Field(() => Boolean, { nullable: true, description: '是否激活' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
