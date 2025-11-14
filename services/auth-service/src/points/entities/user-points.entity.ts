import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UserPoints {
  @Field(() => Int, { description: '当前积分' })
  points: number;

  @Field(() => Int, { description: '累计获得积分' })
  totalPoints: number;
}
