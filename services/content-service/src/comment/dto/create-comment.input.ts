import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, MaxLength, IsOptional, IsUUID } from 'class-validator';

@InputType()
export class CreateCommentInput {
  @Field()
  @IsNotEmpty({ message: '文章ID不能为空' })
  @IsUUID('4', { message: '文章ID格式不正确' })
  postId!: string;

  @Field()
  @IsNotEmpty({ message: '评论内容不能为空' })
  @IsString({ message: '评论内容必须是字符串' })
  @MaxLength(1000, { message: '评论内容不能超过1000个字符' })
  content!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID('4', { message: '父评论ID格式不正确' })
  parentId?: string;
}
