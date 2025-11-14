import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UploadSignature {
  @Field()
  uploadUrl!: string;

  @Field()
  fileKey!: string;

  @Field(() => Int)
  expiresIn!: number;

  @Field()
  uploadId!: string; // 上传会话 ID
}
