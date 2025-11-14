import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import * as crypto from 'crypto';

export interface TwoFactorVerification {
  code: string;
  expiresAt: Date;
  attempts: number;
}

/**
 * 二次验证服务
 * 用于敏感操作的额外安全验证
 */
@Injectable()
export class TwoFactorService {
  private redis: Redis;
  private readonly CODE_LENGTH = 6;
  private readonly CODE_EXPIRY = 5 * 60 * 1000; // 5 分钟
  private readonly MAX_ATTEMPTS = 3;

  constructor(redisUrl?: string) {
    this.redis = new Redis(redisUrl || process.env['REDIS_URL'] || 'redis://localhost:6379');
  }

  /**
   * 生成验证码
   */
  generateCode(): string {
    const code = crypto.randomInt(0, 10 ** this.CODE_LENGTH)
      .toString()
      .padStart(this.CODE_LENGTH, '0');
    return code;
  }

  /**
   * 创建验证会话
   * @param userId 用户 ID
   * @param operation 操作类型（如 'delete_account', 'change_password'）
   */
  async createVerification(
    userId: string,
    operation: string,
  ): Promise<{ code: string; expiresAt: Date }> {
    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + this.CODE_EXPIRY);
    const key = `2fa:${userId}:${operation}`;

    const verification: TwoFactorVerification = {
      code,
      expiresAt,
      attempts: 0,
    };

    await this.redis.setex(
      key,
      Math.ceil(this.CODE_EXPIRY / 1000),
      JSON.stringify(verification),
    );

    return { code, expiresAt };
  }

  /**
   * 验证验证码
   * @param userId 用户 ID
   * @param operation 操作类型
   * @param code 用户输入的验证码
   */
  async verifyCode(
    userId: string,
    operation: string,
    code: string,
  ): Promise<{ valid: boolean; message?: string }> {
    const key = `2fa:${userId}:${operation}`;
    const data = await this.redis.get(key);

    if (!data) {
      return { valid: false, message: '验证码已过期或不存在' };
    }

    const verification: TwoFactorVerification = JSON.parse(data);

    // 检查是否超过最大尝试次数
    if (verification.attempts >= this.MAX_ATTEMPTS) {
      await this.redis.del(key);
      return { valid: false, message: '验证失败次数过多，请重新获取验证码' };
    }

    // 检查验证码是否过期
    if (new Date() > new Date(verification.expiresAt)) {
      await this.redis.del(key);
      return { valid: false, message: '验证码已过期' };
    }

    // 验证码错误
    if (verification.code !== code) {
      verification.attempts += 1;
      await this.redis.setex(
        key,
        Math.ceil((new Date(verification.expiresAt).getTime() - Date.now()) / 1000),
        JSON.stringify(verification),
      );
      return {
        valid: false,
        message: `验证码错误，剩余尝试次数: ${this.MAX_ATTEMPTS - verification.attempts}`,
      };
    }

    // 验证成功，删除验证码
    await this.redis.del(key);
    return { valid: true };
  }

  /**
   * 取消验证会话
   */
  async cancelVerification(userId: string, operation: string): Promise<void> {
    const key = `2fa:${userId}:${operation}`;
    await this.redis.del(key);
  }

  /**
   * 检查是否存在待验证的会话
   */
  async hasActiveVerification(
    userId: string,
    operation: string,
  ): Promise<boolean> {
    const key = `2fa:${userId}:${operation}`;
    const exists = await this.redis.exists(key);
    return exists === 1;
  }

  async disconnect(): Promise<void> {
    await this.redis.quit();
  }
}
