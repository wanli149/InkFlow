import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SiteSettings } from './entities/site-settings.entity';
import { SaveSiteSettingsInput } from './dto/save-site-settings.input';
import { SettingsValidatorService } from './services/settings-validator.service';
import { HtmlSanitizerService } from './services/html-sanitizer.service';
import { CryptoService } from './services/crypto.service';

@Injectable()
export class SiteSettingsService {
  private readonly logger = new Logger(SiteSettingsService.name);
  private readonly CACHE_PREFIX = 'site:settings:';
  private readonly CACHE_TTL = 3600; // 1小时

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly validator: SettingsValidatorService,
    private readonly sanitizer: HtmlSanitizerService,
    private readonly crypto: CryptoService,
  ) {}

  /**
   * 通用获取设置方法
   */
  async getSettings(key: string): Promise<SiteSettings | null> {
    const cacheKey = this.getCacheKey(key);
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      this.logger.debug(`从缓存获取设置: ${key}`);
      const entity = JSON.parse(cached);
      // 解密敏感字段
      entity.settings = this.crypto.decryptSensitiveFields(
        entity.settings,
        this.crypto.getSensitiveFields(key),
      );
      return entity;
    }

    const settings = await (this.prisma as any).siteSettings.findUnique({
      where: { key },
    });

    if (!settings) {
      return null;
    }

    const entity = this.mapToEntity(settings);
    
    // 解密敏感字段
    entity.settings = this.crypto.decryptSensitiveFields(
      entity.settings,
      this.crypto.getSensitiveFields(key),
    );

    // 缓存解密后的数据（注意：缓存中存储的是解密后的数据）
    await this.redis.set(cacheKey, JSON.stringify(entity), this.CACHE_TTL);

    this.logger.debug(`从数据库获取设置: ${key}`);
    return entity;
  }

  /**
   * 通用保存设置方法
   */
  async saveSettings(key: string, settings: Record<string, any>): Promise<SiteSettings> {
    // 1. JSON Schema 验证并清理额外字段
    const validatedSettings = this.validator.validateAndClean(key, settings);

    // 2. HTML 清理（防止 XSS）
    const sanitizedSettings = this.sanitizer.sanitizeSettings(key, validatedSettings);

    // 3. 加密敏感字段
    const encryptedSettings = this.crypto.encryptSensitiveFields(
      sanitizedSettings,
      this.crypto.getSensitiveFields(key),
    );

    // 4. 保存到数据库（存储加密后的数据）
    const saved = await (this.prisma as any).siteSettings.upsert({
      where: { key },
      update: { settings: encryptedSettings as any },
      create: { key, settings: encryptedSettings as any },
    });

    // 5. 失效缓存
    await this.invalidateCache(key);

    this.logger.log(`设置保存成功: ${key}`);

    // 返回解密后的数据给前端
    const entity = this.mapToEntity(saved);
    entity.settings = this.crypto.decryptSensitiveFields(
      entity.settings,
      this.crypto.getSensitiveFields(key),
    );

    return entity;
  }

  // ==================== 基本设置 ====================
  
  async getSiteSettings(): Promise<SiteSettings | null> {
    return this.getSettings('basic_settings');
  }

  async saveSiteSettings(input: SaveSiteSettingsInput): Promise<SiteSettings> {
    return this.saveSettings('basic_settings', input.settings);
  }

  /**
   * 失效缓存
   */
  async invalidateCache(key: string): Promise<void> {
    const cacheKey = this.getCacheKey(key);
    await this.redis.del(cacheKey);
    this.logger.debug(`失效网站设置缓存: ${key}`);
  }

  /**
   * 获取缓存键
   */
  private getCacheKey(key: string): string {
    return `${this.CACHE_PREFIX}${key}`;
  }

  /**
   * 将数据库记录映射为实体
   */
  private mapToEntity(data: any): SiteSettings {
    const settings = typeof data.settings === 'string'
      ? JSON.parse(data.settings)
      : data.settings;

    return {
      id: data.id,
      key: data.key,
      settings: settings,
      updatedAt: data.updatedAt,
      createdAt: data.createdAt,
    };
  }
}
