import { InputType, Field } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { IsString, IsNotEmpty, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class SaveThemeSettingsInput {
  @Field(() => String, { description: '主题 ID' })
  @IsString()
  @IsNotEmpty()
  themeId!: string;

  @Field(() => GraphQLJSON, { description: '主题配置 JSON' })
  @IsObject()
  @IsNotEmpty()
  configJson!: any;
}
