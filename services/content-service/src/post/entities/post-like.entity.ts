import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class PostLike {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  postId!: string;

  @Field(() => ID)
  userId!: string;

  @Field()
  createdAt!: Date;
}
