import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType()
export class AddPostToSeriesInput {
  @Field(() => ID)
  seriesId!: string;

  @Field(() => ID)
  postId!: string;

  @Field(() => Int, { defaultValue: 0 })
  @IsInt()
  @Min(0)
  order?: number;
}
