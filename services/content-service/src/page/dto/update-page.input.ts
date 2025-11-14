import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsEnum, IsBoolean, IsInt, MinLength, MaxLength, Min } from 'class-validator';
import { AccessLevel } from '../../post/enums/access-level.enum';
import { PostStatus } from '../../post/enums/post-status.enum';

@InputType()
export class UpdatePageInput {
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

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  template?: string;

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
  parentId?: string;

  @Field(() => Int, { nullable: true })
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

  @Field(() => Boolean, { nullable: true })
  @IsBoolean()
  @IsOptional()
  showInMenu?: boolean;

  @Field(() => Boolean, { nullable: true })
  @IsBoolean()
  @IsOptional()
  enableComments?: boolean;

  @Field(() => Boolean, { nullable: true })
  @IsBoolean()
  @IsOptional()
  enableSidebar?: boolean;
}
