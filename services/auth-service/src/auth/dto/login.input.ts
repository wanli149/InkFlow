import { InputType, Field } from '@nestjs/graphql';
import { IsString, MinLength } from 'class-validator';

@InputType()
export class LoginInput {
  @Field()
  @IsString()
  emailOrUsername!: string;

  @Field()
  @IsString()
  @MinLength(8, { message: '密码至少需要 8 个字符' })
  password!: string;
}
