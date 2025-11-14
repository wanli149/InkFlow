import { InputType, Field } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsNumber, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class SidebarWidgetInput {
  @Field(() => String, { description: 'Widget 类型' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @Field(() => GraphQLJSON, { description: 'Widget 设置' })
  @IsObject()
  settings!: Record<string, any>;

  @Field(() => Number, { description: '排序顺序' })
  @IsNumber()
  order!: number;
}

@InputType()
export class UpdateSidebarWidgetsInput {
  @Field(() => String, { description: '主题 ID' })
  @IsString()
  @IsNotEmpty()
  themeId!: string;

  @Field(() => [SidebarWidgetInput], { description: '侧边栏 Widget 列表' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SidebarWidgetInput)
  widgets!: SidebarWidgetInput[];
}
