import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class DashboardStats {
  @Field(() => Int, { description: '总用户数' })
  totalUsers!: number;

  @Field(() => Int, { description: '总文章数' })
  totalPosts!: number;

  @Field(() => Int, { description: '付费会员数' })
  paidMembers!: number;

  @Field(() => Int, { description: '今日访问量' })
  todayVisits!: number;

  @Field(() => Int, { description: '已发布文章数' })
  publishedPosts!: number;

  @Field(() => Int, { description: '草稿数' })
  draftPosts!: number;

  @Field(() => Int, { description: '本月新增用户' })
  newUsersThisMonth!: number;

  @Field(() => Int, { description: '本月新增文章' })
  newPostsThisMonth!: number;

  @Field(() => Int, { description: '总浏览量' })
  totalViews!: number;

  @Field(() => Int, { description: '活跃订阅数' })
  activeSubscriptions!: number;
}
