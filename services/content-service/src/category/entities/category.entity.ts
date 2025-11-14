import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class Category {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  slug!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int)
  order!: number;

  @Field({ nullable: true })
  parentId?: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  // 关联字段
  @Field(() => Category, { nullable: true })
  parent?: Category;

  @Field(() => [Category])
  children!: Category[];

  // 计算字段 - 文章数量（由 Resolver 计算）
  @Field(() => Int)
  postCount!: number;
}
