import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

/**
 * 2FA GraphQL Resolver
 * 
 * 提供的 API：
 * - generateTwoFactorSecret: 生成 2FA 密钥和二维码
 * - enableTwoFactor: 启用 2FA
 * - disableTwoFactor: 禁用 2FA
 * - verifyTwoFactorToken: 验证 2FA 令牌
 * - regenerateBackupCodes: 重新生成备用码
 */
@Resolver()
export class TwoFactorResolver {
  constructor(private readonly twoFactorService: TwoFactorService) {}

  /**
   * 生成 2FA 密钥和二维码
   * 
   * 使用场景：用户首次设置 2FA
   */
  @UseGuards(JwtAuthGuard)
  @Mutation(() => TwoFactorSetupResponse)
  async generateTwoFactorSecret(@Context() context: any) {
    const userId = context.req.user.id;
    return this.twoFactorService.generateTwoFactorSecret(userId);
  }

  /**
   * 启用 2FA
   * 
   * 使用场景：用户扫描二维码后，输入验证码确认启用
   */
  @UseGuards(JwtAuthGuard)
  @Mutation(() => Boolean)
  async enableTwoFactor(
    @Args('token') token: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req.user.id;
    return this.twoFactorService.enableTwoFactor(userId, token);
  }

  /**
   * 禁用 2FA
   * 
   * 使用场景：用户关闭 2FA 功能
   */
  @UseGuards(JwtAuthGuard)
  @Mutation(() => Boolean)
  async disableTwoFactor(
    @Args('token') token: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req.user.id;
    return this.twoFactorService.disableTwoFactor(userId, token);
  }

  /**
   * 验证 2FA 令牌
   * 
   * 使用场景：登录时验证 2FA
   */
  @Mutation(() => Boolean)
  async verifyTwoFactorToken(
    @Args('userId') userId: string,
    @Args('token') token: string,
  ): Promise<boolean> {
    return this.twoFactorService.verifyTwoFactorToken(userId, token);
  }

  /**
   * 重新生成备用恢复码
   * 
   * 使用场景：用户丢失备用码或备用码用完
   */
  @UseGuards(JwtAuthGuard)
  @Mutation(() => [String])
  async regenerateBackupCodes(
    @Args('token') token: string,
    @Context() context: any,
  ): Promise<string[]> {
    const userId = context.req.user.id;
    return this.twoFactorService.regenerateBackupCodes(userId, token);
  }

  /**
   * 查询用户 2FA 状态
   */
  @UseGuards(JwtAuthGuard)
  @Query(() => TwoFactorStatus)
  async twoFactorStatus(@Context() context: any) {
    const userId = context.req.user.id;
    // TODO: 实现查询逻辑
    return {
      enabled: false,
      backupCodesRemaining: 0,
    };
  }
}

// GraphQL Types (需要在 schema 中定义)
class TwoFactorSetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

class TwoFactorStatus {
  enabled: boolean;
  backupCodesRemaining: number;
}
