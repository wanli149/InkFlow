import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class PointsPackageEntity {
  @Field(() => String, { description: '套餐ID' })
  id: string;

  @Field(() => String, { description: '套餐名称' })
  name: string;

  @Field(() => Int, { description: '积分数量' })
  points: number;

  @Field(() => Float, { description: '价格（元）' })
  price: number;

  @Field(() => Int, { description: '赠送积分' })
  bonus: number;

  @Field(() => Boolean, { description: '是否启用' })
  isActive: boolean;

  @Field(() => Int, { description: '排序顺序' })
  sortOrder: number;

  @Field(() => String, { nullable: true, description: '描述' })
  description?: string;

  @Field(() => Date, { description: '创建时间' })
  createdAt: Date;

  @Field(() => Date, { description: '更新时间' })
  updatedAt: Date;
}
