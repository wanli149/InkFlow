import { ObjectType, Field, ID, Int } from '@nestjs/graphql';
import { Directive } from '@nestjs/graphql';

@ObjectType()
@Directive('@key(fields: "id")')
export class Media {
  @Field(() => ID)
  id!: string;

  @Field()
  filename!: string;

  @Field()
  originalName!: string;

  @Field()
  filePath!: string;

  @Field()
  mimeType!: string;

  @Field(() => Int)
  fileSize!: number;

  @Field()
  uploaderId!: string;

  @Field()
  isPublic!: boolean;

  @Field()
  url!: string; // 计算字段，根据 isPublic 返回公共或签名 URL

  @Field()
  createdAt!: Date;
}
