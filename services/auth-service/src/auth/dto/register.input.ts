import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';

@InputType()
export class RegisterInput {
  @Field()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email!: string;

  @Field()
  @IsString()
  @MinLength(3, { message: '用户名至少需要 3 个字符' })
  @MaxLength(20, { message: '用户名最多 20 个字符' })
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: '用户名只能包含字母、数字、下划线和连字符',
  })
  username!: string;

  @Field()
  @IsString()
  @MinLength(8, { message: '密码至少需要 8 个字符' })
  @MaxLength(50, { message: '密码最多 50 个字符' })
  password!: string;
}
