import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class Tag {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  slug!: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Int, { nullable: true, description: '使用该标签的文章数量' })
  postCount?: number;
}
