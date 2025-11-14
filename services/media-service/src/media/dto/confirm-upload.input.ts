import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

@InputType()
export class ConfirmUploadInput {
  @Field()
  @IsUUID()
  @IsNotEmpty()
  uploadId!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  fileKey!: string;
}
