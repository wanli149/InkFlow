import { InputType, Field, Int, Float } from '@nestjs/graphql';
import { IsString, IsInt, IsNumber, Min, IsOptional, IsBoolean } from 'class-validator';

@InputType()
export class UpdatePointsPackageInput {
  @Field(() => String, { nullable: true, description: '套餐名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @Field(() => Int, { nullable: true, description: '积分数量' })
  @IsInt()
  @Min(1)
  @IsOptional()
  points?: number;

  @Field(() => Float, { nullable: true, description: '价格（元）' })
  @IsNumber()
  @Min(0.01)
  @IsOptional()
  price?: number;

  @Field(() => Int, { nullable: true, description: '赠送积分' })
  @IsInt()
  @Min(0)
  @IsOptional()
  bonus?: number;

  @Field(() => String, { nullable: true, description: '描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @Field(() => Int, { nullable: true, description: '排序顺序' })
  @IsInt()
  @IsOptional()
  sortOrder?: number;

  @Field(() => Boolean, { nullable: true, description: '是否启用' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
