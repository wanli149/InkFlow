import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsInt, Min, Max, Matches } from 'class-validator';

@InputType()
export class GetUploadSignatureInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  filename!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z]+\/[a-z0-9\-\+\.]+$/, {
    message: 'Invalid MIME type format',
  })
  contentType!: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(10485760) // 10MB 默认最大值
  fileSize!: number;
}
