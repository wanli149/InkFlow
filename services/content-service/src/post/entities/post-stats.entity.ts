import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class PostStats {
  @Field(() => Int, { description: '总文章数' })
  totalPosts!: number;

  @Field(() => Int, { description: '已发布文章数' })
  publishedPosts!: number;

  @Field(() => Int, { description: '草稿数' })
  draftPosts!: number;

  @Field(() => Int, { description: '本月新增文章' })
  newPostsThisMonth!: number;

  @Field(() => Int, { description: '总浏览量' })
  totalViews!: number;
}
