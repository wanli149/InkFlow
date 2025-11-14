import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

@InputType()
export class UpdateTagInput {
  @Field(() => ID)
  @IsString()
  id!: string;

  @Field({ nullable: true })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  @IsOptional()
  name?: string;

  @Field({ nullable: true })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  @IsOptional()
  slug?: string;
}
