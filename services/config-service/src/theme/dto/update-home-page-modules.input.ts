import { InputType, Field } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsObject, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class HomePageModuleInput {
  @Field(() => String, { description: '模块类型' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @Field(() => GraphQLJSON, { description: '模块设置' })
  @IsObject()
  settings!: Record<string, any>;

  @Field(() => Number, { description: '排序顺序' })
  @IsNumber()
  order!: number;
}

@InputType()
export class UpdateHomePageModulesInput {
  @Field(() => String, { description: '主题 ID' })
  @IsString()
  @IsNotEmpty()
  themeId!: string;

  @Field(() => [HomePageModuleInput], { description: '首页模块列表' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HomePageModuleInput)
  modules!: HomePageModuleInput[];
}
