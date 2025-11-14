import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsEnum, IsArray, MinLength, MaxLength } from 'class-validator';
import { AccessLevel } from '../enums/access-level.enum';
import { PostStatus } from '../enums/post-status.enum';

@InputType()
export class UpdatePostInput {
  @Field(() => ID)
  @IsString()
  id!: string;

  @Field({ nullable: true })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  title?: string;

  @Field({ nullable: true })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  slug?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  content?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @Field(() => AccessLevel, { nullable: true })
  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel;

  @Field(() => PostStatus, { nullable: true })
  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @Field(() => ID, { nullable: true })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @Field(() => [ID], { nullable: true })
  @IsArray()
  @IsOptional()
  tagIds?: string[];

  // 注意：资源链接现在是独立表，通过 ResourceService 单独管理
  // 不再在更新文章时直接修改资源链接

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaDescription?: string;
}
