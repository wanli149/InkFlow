import { ObjectType, Field, ID, Int } from '@nestjs/graphql';
import { Post } from '../../post/entities/post.entity';

@ObjectType()
export class PostSeriesItem {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  seriesId!: string;

  @Field(() => ID)
  postId!: string;

  @Field(() => Int)
  order!: number;

  @Field(() => Post, { nullable: true })
  post?: Post;
}

@ObjectType()
export class PostSeries {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  slug!: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => String, { nullable: true })
  coverImage?: string | null;

  @Field()
  authorId!: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => [PostSeriesItem])
  posts!: PostSeriesItem[];

  @Field(() => Int)
  postCount!: number;
}
