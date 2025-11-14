import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsUrl, IsOptional, IsInt, Min } from 'class-validator';

@InputType()
export class CreateFriendLinkInput {
  @Field()
  @IsString()
  name!: string;

  @Field()
  @IsUrl()
  url!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  logo?: string;

  @Field(() => Int, { defaultValue: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
