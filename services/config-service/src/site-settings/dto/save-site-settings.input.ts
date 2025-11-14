import { InputType, Field } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { IsObject } from 'class-validator';

@InputType()
export class SaveSiteSettingsInput {
  @Field(() => GraphQLJSON, { description: '网站设置内容' })
  @IsObject()
  settings!: Record<string, any>;
}
