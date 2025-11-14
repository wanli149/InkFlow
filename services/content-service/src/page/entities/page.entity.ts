import { ObjectType, Field, ID, Int, Directive } from '@nestjs/graphql';
import { AccessLevel } from '../../post/enums/access-level.enum';
import { PostStatus } from '../../post/enums/post-status.enum';

@ObjectType()
@Directive('@key(fields: "id")')
export class Page {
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

  @Field({ defaultValue: 'default' })
  template!: string;

  @Field(() => AccessLevel)
  accessLevel!: AccessLevel;

  @Field(() => PostStatus)
  status!: PostStatus;

  @Field()
  authorId!: string;

  @Field(() => ID, { nullable: true })
  parentId?: string;

  @Field(() => Int, { defaultValue: 0 })
  order!: number;

  @Field({ nullable: true })
  metaTitle?: string;

  @Field({ nullable: true })
  metaDescription?: string;

  @Field({ nullable: true })
  metaKeywords?: string;

  @Field({ nullable: true })
  featuredImage?: string;

  @Field(() => Boolean, { defaultValue: true })
  showInMenu!: boolean;

  @Field(() => Boolean, { defaultValue: false })
  enableComments!: boolean;

  @Field(() => Boolean, { defaultValue: true })
  enableSidebar!: boolean;

  @Field({ nullable: true })
  publishedAt?: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  // 关联字段
  @Field(() => Page, { nullable: true })
  parent?: Page;

  @Field(() => [Page], { defaultValue: [] })
  children!: Page[];

  // Federation 扩展字段 - 作者信息将由 Auth Service 提供
  @Field(() => String)
  author!: string;
}
