import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

@InputType()
export class CreateAdSlotInput {
  @Field(() => String, { description: '广告位 ID' })
  @IsString()
  @IsNotEmpty()
  slotId!: string;

  @Field(() => String, { description: '广告位名称' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Field(() => String, { nullable: true, description: '广告代码' })
  @IsString()
  @IsOptional()
  adCode?: string;

  @Field(() => Boolean, { defaultValue: true, description: '是否激活' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
