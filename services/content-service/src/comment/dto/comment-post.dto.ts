import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType('CommentPost')
export class CommentPostDto {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  slug!: string;
}
