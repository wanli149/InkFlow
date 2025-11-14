import { InputType, Field, Int, Float } from '@nestjs/graphql';
import { IsString, IsInt, IsNumber, Min, IsOptional } from 'class-validator';

@InputType()
export class CreatePointsPackageInput {
  @Field(() => String, { description: '套餐名称' })
  @IsString()
  name: string;

  @Field(() => Int, { description: '积分数量' })
  @IsInt()
  @Min(1)
  points: number;

  @Field(() => Float, { description: '价格（元）' })
  @IsNumber()
  @Min(0.01)
  price: number;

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
}
