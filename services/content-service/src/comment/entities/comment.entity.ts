import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { CommentPostDto } from '../dto/comment-post.dto';

export enum CommentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SPAM = 'SPAM',
}

registerEnumType(CommentStatus, {
  name: 'CommentStatus',
  description: '评论状态',
});

@ObjectType()
export class Comment {
  @Field(() => ID)
  id!: string;

  @Field()
  postId!: string;

  @Field()
  authorId!: string;

  @Field()
  content!: string;

  @Field(() => CommentStatus)
  status!: CommentStatus;

  @Field({ nullable: true })
  parentId?: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  // 作者信息字段（从用户服务获取或缓存）
  @Field({ nullable: true })
  authorName?: string;

  @Field({ nullable: true })
  authorAvatar?: string;

  // 虚拟字段 - 通过 resolver 解析
  @Field(() => Comment, { nullable: true })
  parent?: Comment;

  @Field(() => [Comment], { nullable: true })
  replies?: Comment[];

  @Field(() => CommentPostDto, { nullable: true })
  post?: CommentPostDto;
}
