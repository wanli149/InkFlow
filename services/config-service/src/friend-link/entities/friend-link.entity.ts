import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class FriendLink {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  url!: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => String, { nullable: true })
  logo?: string | null;

  @Field(() => Int)
  order!: number;

  @Field()
  isActive!: boolean;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
