import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsEnum, IsBoolean, IsInt, MinLength, MaxLength, Min } from 'class-validator';
import { AccessLevel } from '../../post/enums/access-level.enum';
import { PostStatus } from '../../post/enums/post-status.enum';

@InputType()
export class CreatePageInput {
  @Field()
  @IsString()
  @MinLength(1, { message: '标题不能为空' })
  @MaxLength(200, { message: '标题最多 200 个字符' })
  title!: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  slug?: string;

  @Field()
  @IsString()
  @MinLength(1, { message: '内容不能为空' })
  content!: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @Field({ nullable: true, defaultValue: 'default' })
  @IsString()
  @IsOptional()
  template?: string;

  @Field(() => AccessLevel, { defaultValue: AccessLevel.PUBLIC })
  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel;

  @Field(() => PostStatus, { nullable: true, defaultValue: PostStatus.DRAFT })
  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @Field(() => ID, { nullable: true })
  @IsString()
  @IsOptional()
  parentId?: string;

  @Field(() => Int, { nullable: true, defaultValue: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaDescription?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  metaKeywords?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  featuredImage?: string;

  @Field(() => Boolean, { nullable: true, defaultValue: true })
  @IsBoolean()
  @IsOptional()
  showInMenu?: boolean;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsBoolean()
  @IsOptional()
  enableComments?: boolean;

  @Field(() => Boolean, { nullable: true, defaultValue: true })
  @IsBoolean()
  @IsOptional()
  enableSidebar?: boolean;
}
