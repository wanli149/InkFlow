import { ObjectType, Field, ID, Int, Directive } from '@nestjs/graphql';
import { AccessLevel } from '../enums/access-level.enum';
import { PostStatus } from '../enums/post-status.enum';
import { Category } from '../../category/entities/category.entity';
import { Tag } from '../../tag/entities/tag.entity';
import { ResourceLink } from '../../resource/entities/resource-link.entity';

@ObjectType()
@Directive('@key(fields: "id")')
export class Post {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  slug!: string;

  @Field()
  content!: string;

  @Field({ nullable: true })
  excerpt?: string;

  @Field(() => AccessLevel)
  accessLevel!: AccessLevel;

  @Field(() => PostStatus)
  status!: PostStatus;

  @Field()
  authorId!: string;

  // 资源链接现在是独立表，通过关联查询
  @Field(() => [ResourceLink], { nullable: true })
  resources?: ResourceLink[];

  @Field({ nullable: true })
  metaTitle?: string;

  @Field({ nullable: true })
  metaDescription?: string;

  @Field({ nullable: true })
  featuredImage?: string;

  @Field(() => Boolean, { defaultValue: false })
  featured!: boolean;

  @Field(() => Int)
  viewCount!: number;

  @Field(() => Int)
  commentCount!: number;

  @Field(() => Int)
  likeCount!: number;

  @Field({ nullable: true })
  publishedAt?: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  // 关联字段
  @Field(() => Category, { nullable: true })
  category?: Category;

  @Field(() => [Tag])
  tags!: Tag[];

  // 计算字段 - 内容是否受限（由 Resolver 计算）
  @Field(() => Boolean, { nullable: true })
  isRestricted?: boolean;

  // 计算字段 - 当前用户是否点赞了此文章（由 Resolver 计算）
  @Field(() => Boolean, { nullable: true })
  isLiked?: boolean;

  // Federation 扩展字段 - 作者信息将由 Auth Service 提供
  // 注意：这里返回的是authorId（String），不是User对象
  @Field(() => String)
  author!: string;
}
