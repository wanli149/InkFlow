import { Injectable, Logger } from '@nestjs/common';
import { TwoFactorService as BaseTwoFactorService } from '@inkflow/shared-utils';

@Injectable()
export class TwoFactorService extends BaseTwoFactorService {
  protected readonly logger = new Logger(TwoFactorService.name);

  constructor() {
    super(process.env['REDIS_URL']);
  }

  /**
   * 发送验证码（通过邮件或短信）
   * 这里简化实现，实际应该集成邮件/短信服务
   */
  async sendVerificationCode(
    userId: string,
    email: string,
    operation: string,
  ): Promise<{ success: boolean; expiresAt: Date }> {
    const { code, expiresAt } = await this.createVerification(userId, operation);

    // TODO: 实际应该通过邮件或短信发送验证码
    this.logger.log(`[2FA] 验证码已生成 - 用户: ${email}, 操作: ${operation}, 过期时间: ${expiresAt}`);
    this.logger.debug(`[2FA] 验证码: ${code}`); // 仅在开发环境显示

    return { success: true, expiresAt };
  }
}
