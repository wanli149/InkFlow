import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsUrl, MinLength, MaxLength } from 'class-validator';

@InputType()
export class UpdateSeriesInput {
  @Field(() => ID)
  id!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  coverImage?: string;
}
