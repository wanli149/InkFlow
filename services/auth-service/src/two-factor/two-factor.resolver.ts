import { Resolver, Mutation, Args, ObjectType, Field } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver()
export class TwoFactorResolver {
  constructor(private twoFactorService: TwoFactorService) {}

  @Mutation(() => TwoFactorResponse)
  @UseGuards(AuthGuard)
  async requestTwoFactorCode(
    @CurrentUser() user: User,
    @Args('operation') operation: string,
  ): Promise<TwoFactorResponse> {
    const result = await this.twoFactorService.sendVerificationCode(
      user.id,
      user.email,
      operation,
    );

    return {
      success: result.success,
      message: '验证码已发送',
      expiresAt: result.expiresAt,
    };
  }

  @Mutation(() => VerifyCodeResponse)
  @UseGuards(AuthGuard)
  async verifyTwoFactorCode(
    @CurrentUser() user: User,
    @Args('operation') operation: string,
    @Args('code') code: string,
  ): Promise<VerifyCodeResponse> {
    const result = await this.twoFactorService.verifyCode(
      user.id,
      operation,
      code,
    );

    return {
      valid: result.valid,
      message: result.message || (result.valid ? '验证成功' : '验证失败'),
    };
  }
}

// GraphQL Types
@ObjectType()
class TwoFactorResponse {
  @Field()
  success!: boolean;

  @Field()
  message!: string;

  @Field()
  expiresAt!: Date;
}

@ObjectType()
class VerifyCodeResponse {
  @Field()
  valid!: boolean;

  @Field()
  message!: string;
}
