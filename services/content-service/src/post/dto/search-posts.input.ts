import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';

@InputType()
export class SearchPostsInput {
  @Field(() => String, { description: '搜索关键词' })
  @IsString()
  query: string;

  @Field(() => Int, { nullable: true, description: '页码', defaultValue: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @Field(() => Int, { nullable: true, description: '每页数量', defaultValue: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @Field(() => String, { nullable: true, description: '分类 ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @Field(() => [String], { nullable: true, description: '标签 ID 列表' })
  @IsOptional()
  tagIds?: string[];
}
