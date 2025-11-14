import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

/**
 * 双因素认证 (2FA) 服务
 * 
 * 功能：
 * 1. 生成 2FA 密钥和二维码
 * 2. 验证 2FA 令牌
 * 3. 启用/禁用 2FA
 * 4. 生成备用恢复码
 * 
 * 使用的算法：TOTP (Time-based One-Time Password)
 * 兼容：Google Authenticator, Authy, Microsoft Authenticator
 */
@Injectable()
export class TwoFactorService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 为用户生成 2FA 密钥和二维码
   * 
   * @param userId - 用户 ID
   * @returns 密钥和二维码 URL
   */
  async generateTwoFactorSecret(userId: string): Promise<{
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
  }> {
    // 查询用户信息
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, twoFactorEnabled: true },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled for this user');
    }

    // 生成密钥
    const secret = speakeasy.generateSecret({
      name: `InkFlow (${user.email})`,
      issuer: 'InkFlow Blog System',
      length: 32,
    });

    // 生成二维码
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    // 生成备用恢复码（10个）
    const backupCodes = this.generateBackupCodes(10);

    // 临时存储密钥（未启用状态）
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorSecret: secret.base32,
        twoFactorBackupCodes: JSON.stringify(backupCodes),
      },
    });

    return {
      secret: secret.base32,
      qrCodeUrl,
      backupCodes,
    };
  }

  /**
   * 验证并启用 2FA
   * 
   * @param userId - 用户 ID
   * @param token - 用户输入的 6 位验证码
   * @returns 是否启用成功
   */
  async enableTwoFactor(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorSecret: true, twoFactorEnabled: true },
    });

    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('2FA secret not found. Please generate a new secret.');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // 验证令牌
    const isValid = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 2, // 允许前后 2 个时间窗口（60秒）
    });

    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    // 启用 2FA
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
    });

    return true;
  }

  /**
   * 禁用 2FA
   * 
   * @param userId - 用户 ID
   * @param token - 验证码或备用恢复码
   */
  async disableTwoFactor(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        twoFactorSecret: true,
        twoFactorEnabled: true,
        twoFactorBackupCodes: true,
      },
    });

    if (!user || !user.twoFactorEnabled) {
      throw new BadRequestException('2FA is not enabled');
    }

    // 验证令牌或备用码
    const isValid = await this.verifyTwoFactorToken(userId, token);

    if (!isValid) {
      throw new UnauthorizedException('Invalid verification code');
    }

    // 禁用 2FA 并清除密钥
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorBackupCodes: null,
      },
    });

    return true;
  }

  /**
   * 验证 2FA 令牌
   * 
   * @param userId - 用户 ID
   * @param token - 6 位验证码或备用恢复码
   * @returns 是否验证成功
   */
  async verifyTwoFactorToken(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        twoFactorSecret: true,
        twoFactorEnabled: true,
        twoFactorBackupCodes: true,
      },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      return false;
    }

    // 尝试验证 TOTP 令牌
    const isTotpValid = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 2,
    });

    if (isTotpValid) {
      return true;
    }

    // 尝试验证备用恢复码
    if (user.twoFactorBackupCodes) {
      const backupCodes: string[] = JSON.parse(user.twoFactorBackupCodes);
      const codeIndex = backupCodes.indexOf(token);

      if (codeIndex !== -1) {
        // 使用后移除该恢复码
        backupCodes.splice(codeIndex, 1);
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            twoFactorBackupCodes: JSON.stringify(backupCodes),
          },
        });
        return true;
      }
    }

    return false;
  }

  /**
   * 生成备用恢复码
   * 
   * @param count - 生成数量
   * @returns 恢复码数组
   */
  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // 生成 8 位随机码（格式：XXXX-XXXX）
      const code = this.generateRandomCode(8);
      codes.push(`${code.slice(0, 4)}-${code.slice(4)}`);
    }
    return codes;
  }

  /**
   * 生成随机码
   */
  private generateRandomCode(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * 重新生成备用恢复码
   * 
   * @param userId - 用户 ID
   * @param token - 当前有效的验证码
   * @returns 新的备用恢复码
   */
  async regenerateBackupCodes(userId: string, token: string): Promise<string[]> {
    // 验证当前令牌
    const isValid = await this.verifyTwoFactorToken(userId, token);
    if (!isValid) {
      throw new UnauthorizedException('Invalid verification code');
    }

    // 生成新的备用码
    const backupCodes = this.generateBackupCodes(10);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorBackupCodes: JSON.stringify(backupCodes),
      },
    });

    return backupCodes;
  }
}
