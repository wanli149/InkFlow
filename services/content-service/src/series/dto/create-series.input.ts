import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsUrl, MinLength, MaxLength, Matches } from 'class-validator';

@InputType()
export class CreateSeriesInput {
  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @Field()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug 只能包含小写字母、数字和连字符',
  })
  slug!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  coverImage?: string;
}
