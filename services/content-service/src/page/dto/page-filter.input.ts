import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { PostStatus } from '../../post/enums/post-status.enum';

@InputType()
export class PageFilterInput {
  @Field(() => PostStatus, { nullable: true })
  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @Field(() => ID, { nullable: true })
  @IsString()
  @IsOptional()
  authorId?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  template?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  search?: string;

  @Field(() => ID, { nullable: true })
  @IsString()
  @IsOptional()
  parentId?: string;
}
