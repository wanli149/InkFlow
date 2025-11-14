import { ObjectType, Field, ID } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';

@ObjectType()
export class SiteSettings {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  key!: string;

  @Field(() => GraphQLJSON)
  settings!: Record<string, any>;

  @Field()
  updatedAt!: Date;

  @Field()
  createdAt!: Date;
}
