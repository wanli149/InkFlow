import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsString, IsInt, Min } from 'class-validator';

@InputType()
export class PageOrderUpdateInput {
  @Field(() => ID)
  @IsString()
  id!: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  order!: number;

  @Field(() => ID, { nullable: true })
  @IsString()
  parentId?: string | null;
}
