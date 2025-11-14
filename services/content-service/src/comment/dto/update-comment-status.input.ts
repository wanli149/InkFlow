import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsEnum } from 'class-validator';
import { CommentStatus } from '../entities/comment.entity';

@InputType()
export class UpdateCommentStatusInput {
  @Field()
  @IsNotEmpty({ message: '评论ID不能为空' })
  @IsUUID('4', { message: '评论ID格式不正确' })
  id!: string;

  @Field(() => CommentStatus)
  @IsNotEmpty({ message: '状态不能为空' })
  @IsEnum(CommentStatus, { message: '状态值不正确' })
  status!: CommentStatus;
}
