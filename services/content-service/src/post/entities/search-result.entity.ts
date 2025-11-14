import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Post } from './post.entity';

@ObjectType()
export class SearchPostsResult {
  @Field(() => [Post], { description: '搜索结果列表' })
  items: Post[];

  @Field(() => Int, { description: '总数' })
  total: number;

  @Field(() => Int, { description: '当前页' })
  page: number;

  @Field(() => Int, { description: '每页数量' })
  limit: number;

  @Field(() => Boolean, { description: '是否有更多' })
  hasMore: boolean;
}
