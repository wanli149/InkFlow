import { InputType, Field } from '@nestjs/graphql';
import { IsString, MinLength, MaxLength } from 'class-validator';

@InputType()
export class CreateTagInput {
  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  name!: string;

  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  slug!: string;
}
