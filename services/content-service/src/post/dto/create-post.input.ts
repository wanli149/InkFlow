import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsEnum, IsArray, MinLength, MaxLength } from 'class-validator';
import { AccessLevel } from '../enums/access-level.enum';

@InputType()
export class CreatePostInput {
  @Field()
  @IsString()
  @MinLength(1, { message: '标题不能为空' })
  @MaxLength(200, { message: '标题最多 200 个字符' })
  title!: string;

  @Field()
  @IsString()
  @MinLength(1, { message: 'Slug 不能为空' })
  @MaxLength(200, { message: 'Slug 最多 200 个字符' })
  slug!: string;

  @Field()
  @IsString()
  @MinLength(1, { message: '内容不能为空' })
  content!: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @Field(() => AccessLevel, { defaultValue: AccessLevel.PUBLIC })
  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel;

  @Field(() => ID, { nullable: true })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @Field(() => [ID], { defaultValue: [] })
  @IsArray()
  @IsOptional()
  tagIds?: string[];

  // 注意：资源链接现在是独立表，通过 ResourceService 单独管理
  // 不再在创建文章时直接添加资源链接

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaDescription?: string;
}
