import { Injectable, Logger } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

@Injectable()
export class CryptoService {
  private readonly logger = new Logger(CryptoService.name);
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 16;
  private readonly saltLength = 64;
  private readonly tagLength = 16;
  private readonly encoding: BufferEncoding = 'hex';

  // 从环境变量获取加密密钥，如果没有则使用默认值（开发环境）
  private readonly secret = process.env['ENCRYPTION_SECRET'] || 'default-secret-key-change-in-production';

  /**
   * 加密敏感信息
   */
  encrypt(plaintext: string): string {
    if (!plaintext) {
      return '';
    }

    try {
      // 生成随机盐和 IV
      const salt = randomBytes(this.saltLength);
      const iv = randomBytes(this.ivLength);

      // 使用 scrypt 从密钥派生加密密钥
      const key = scryptSync(this.secret, salt, this.keyLength);

      // 创建加密器
      const cipher = createCipheriv(this.algorithm, key, iv);

      // 加密数据
      let encrypted = cipher.update(plaintext, 'utf8', this.encoding);
      encrypted += cipher.final(this.encoding);

      // 获取认证标签
      const tag = cipher.getAuthTag();

      // 组合：salt + iv + tag + encrypted
      const result = Buffer.concat([
        salt,
        iv,
        tag,
        Buffer.from(encrypted, this.encoding),
      ]).toString(this.encoding);

      this.logger.debug(`Encrypted data: ${plaintext.length} chars -> ${result.length} chars`);

      return result;
    } catch (error) {
      this.logger.error('Encryption failed:', error);
      throw new Error('加密失败');
    }
  }

  /**
   * 解密敏感信息
   */
  decrypt(ciphertext: string): string {
    if (!ciphertext) {
      return '';
    }

    try {
      // 将十六进制字符串转换为 Buffer
      const buffer = Buffer.from(ciphertext, this.encoding);

      // 提取各个部分
      const salt = buffer.subarray(0, this.saltLength);
      const iv = buffer.subarray(this.saltLength, this.saltLength + this.ivLength);
      const tag = buffer.subarray(
        this.saltLength + this.ivLength,
        this.saltLength + this.ivLength + this.tagLength,
      );
      const encrypted = buffer.subarray(this.saltLength + this.ivLength + this.tagLength);

      // 使用 scrypt 从密钥派生解密密钥
      const key = scryptSync(this.secret, salt, this.keyLength);

      // 创建解密器
      const decipher = createDecipheriv(this.algorithm, key, iv);
      decipher.setAuthTag(tag);

      // 解密数据
      let decrypted = decipher.update(encrypted.toString(this.encoding), this.encoding, 'utf8');
      decrypted += decipher.final('utf8');

      this.logger.debug(`Decrypted data: ${ciphertext.length} chars -> ${decrypted.length} chars`);

      return decrypted;
    } catch (error) {
      this.logger.error('Decryption failed:', error);
      throw new Error('解密失败');
    }
  }

  /**
   * 递归加密对象中的敏感字段
   */
  encryptSensitiveFields(obj: any, sensitiveFields: string[]): any {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.encryptSensitiveFields(item, sensitiveFields));
    }

    const encrypted: any = {};

    for (const [key, value] of Object.entries(obj)) {
      if (sensitiveFields.includes(key) && typeof value === 'string' && value) {
        // 加密敏感字段
        encrypted[key] = this.encrypt(value);
      } else if (typeof value === 'object' && value !== null) {
        // 递归处理嵌套对象
        encrypted[key] = this.encryptSensitiveFields(value, sensitiveFields);
      } else {
        // 保持原值
        encrypted[key] = value;
      }
    }

    return encrypted;
  }

  /**
   * 递归解密对象中的敏感字段
   */
  decryptSensitiveFields(obj: any, sensitiveFields: string[]): any {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.decryptSensitiveFields(item, sensitiveFields));
    }

    const decrypted: any = {};

    for (const [key, value] of Object.entries(obj)) {
      if (sensitiveFields.includes(key) && typeof value === 'string' && value) {
        try {
          // 解密敏感字段
          decrypted[key] = this.decrypt(value);
        } catch (error) {
          // 如果解密失败，可能是未加密的数据，保持原值
          this.logger.warn(`Failed to decrypt field ${key}, keeping original value`);
          decrypted[key] = value;
        }
      } else if (typeof value === 'object' && value !== null) {
        // 递归处理嵌套对象
        decrypted[key] = this.decryptSensitiveFields(value, sensitiveFields);
      } else {
        // 保持原值
        decrypted[key] = value;
      }
    }

    return decrypted;
  }

  /**
   * 根据设置类型获取敏感字段列表
   */
  getSensitiveFields(key: string): string[] {
    const sensitiveFieldsMap: Record<string, string[]> = {
      email_settings: ['pass'], // smtp.auth.pass
      ai_settings: ['openaiApiKey'],
      payment_settings: ['appSecret', 'apiKey', 'privateKey'], // 微信/支付宝密钥
      search_settings: [], // 搜索配置通常不包含敏感信息
      seo_settings: [],
      basic_settings: [],
    };

    return sensitiveFieldsMap[key] || [];
  }
}
