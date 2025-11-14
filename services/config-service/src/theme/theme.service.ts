import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ThemeSettings } from './entities/theme-settings.entity';
import { ThemeValidatorService } from './services/theme-validator.service';
import { HtmlSanitizerService } from './services/html-sanitizer.service';
import { ThemeSchemaValidatorService } from './services/theme-schema-validator.service';
import { SaveThemeSettingsInput } from './dto/save-theme-settings.input';

@Injectable()
export class ThemeService {
  private readonly logger = new Logger(ThemeService.name);
  private readonly CACHE_PREFIX = 'theme:settings:';
  private readonly CACHE_TTL = parseInt(
    process.env['THEME_SETTINGS_CACHE_TTL'] || '3600',
    10,
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly validator: ThemeValidatorService,
    private readonly sanitizer: HtmlSanitizerService,
    private readonly schemaValidator: ThemeSchemaValidatorService,
  ) {}

  /**
   * 获取主题配置（带缓存）
   */
  async getThemeSettings(themeId: string): Promise<ThemeSettings | null> {
    // 尝试从缓存获取
    const cacheKey = this.getCacheKey(themeId);
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      this.logger.debug(`从缓存获取主题配置: ${themeId}`);
      return JSON.parse(cached);
    }

    // 从数据库获取
    const settings = await this.prisma.themeSettings.findUnique({
      where: { themeId },
    });

    if (!settings) {
      return null;
    }

    const entity = this.mapToEntity(settings);

    // 写入缓存
    await this.redis.set(
      cacheKey,
      JSON.stringify(entity),
      this.CACHE_TTL,
    );

    this.logger.debug(`从数据库获取主题配置: ${themeId}`);
    return entity;
  }

  /**
   * 保存主题配置
   */
  async saveThemeSettings(
    input: SaveThemeSettingsInput,
  ): Promise<ThemeSettings> {
    const { themeId, configJson } = input;

    // 1. JSON Schema 验证
    const schemaValidation = this.schemaValidator.validateThemeConfig(configJson);
    if (!schemaValidation.valid) {
      throw new BadRequestException(
        `主题配置验证失败: ${schemaValidation.errors?.join(', ')}`,
      );
    }

    // 2. 业务逻辑验证
    this.validator.validateThemeConfig(configJson);

    // 3. 清理 HTML 内容
    const sanitizedConfig = this.sanitizer.sanitizeConfig(configJson);

    // 4. 保存到数据库
    const settings = await this.prisma.themeSettings.upsert({
      where: { themeId },
      update: {
        configJson: sanitizedConfig,
      },
      create: {
        themeId,
        configJson: sanitizedConfig,
      },
    });

    // 5. 失效缓存
    await this.invalidateCache(themeId);

    this.logger.log(`保存主题配置成功: ${themeId}`);

    return this.mapToEntity(settings);
  }

  /**
   * 更新首页模块配置
   * 只更新 homePageModules，保留其他配置不变
   */
  async updateHomePageModules(
    themeId: string,
    modules: any[],
  ): Promise<ThemeSettings> {
    // 1. 获取当前配置
    const currentSettings = await this.getThemeSettings(themeId);
    
    if (!currentSettings) {
      throw new BadRequestException(`主题 ${themeId} 不存在`);
    }

    // 2. 验证模块配置
    this.validator.validateModules(modules, 'homePageModules');

    // 3. 合并配置（确保类型正确）
    const currentConfig = typeof currentSettings.configJson === 'string'
      ? JSON.parse(currentSettings.configJson)
      : currentSettings.configJson;

    const updatedConfig = {
      ...currentConfig,
      homePageModules: modules,
    };

    // 4. 保存到数据库
    const settings = await this.prisma.themeSettings.update({
      where: { themeId },
      data: {
        configJson: updatedConfig as any, // 使用 any 避免 Prisma 类型问题
      },
    });

    // 5. 失效缓存
    await this.invalidateCache(themeId);

    this.logger.log(`更新首页模块成功: ${themeId}, 模块数量: ${modules.length}`);

    return this.mapToEntity(settings);
  }

  /**
   * 更新侧边栏 Widgets 配置
   * 只更新 sidebarWidgets，保留其他配置不变
   */
  async updateSidebarWidgets(
    themeId: string,
    widgets: any[],
  ): Promise<ThemeSettings> {
    // 1. 获取当前配置
    const currentSettings = await this.getThemeSettings(themeId);
    
    if (!currentSettings) {
      throw new BadRequestException(`主题 ${themeId} 不存在`);
    }

    // 2. 验证 widgets 配置
    this.validator.validateModules(widgets, 'sidebarWidgets');

    // 3. 合并配置
    const currentConfig = typeof currentSettings.configJson === 'string'
      ? JSON.parse(currentSettings.configJson)
      : currentSettings.configJson;

    const updatedConfig = {
      ...currentConfig,
      sidebarWidgets: widgets,
    };

    // 4. 保存到数据库
    const settings = await this.prisma.themeSettings.update({
      where: { themeId },
      data: {
        configJson: updatedConfig as any,
      },
    });

    // 5. 失效缓存
    await this.invalidateCache(themeId);

    this.logger.log(`更新侧边栏 Widgets 成功: ${themeId}, Widget 数量: ${widgets.length}`);

    return this.mapToEntity(settings);
  }

  /**
   * 失效主题配置缓存
   */
  async invalidateCache(themeId: string): Promise<void> {
    const cacheKey = this.getCacheKey(themeId);
    await this.redis.del(cacheKey);
    this.logger.debug(`失效主题配置缓存: ${themeId}`);
  }

  /**
   * 获取缓存键
   */
  private getCacheKey(themeId: string): string {
    return `${this.CACHE_PREFIX}${themeId}`;
  }

  /**
   * 将数据库记录映射为实体
   */
  private mapToEntity(data: any): ThemeSettings {
    const configJson = typeof data.configJson === 'string' 
      ? JSON.parse(data.configJson) 
      : data.configJson;

    return {
      id: data.id,
      themeId: data.themeId,
      configJson: configJson,
      homePageModules: configJson.homePageModules || [],
      sidebarWidgets: configJson.sidebarWidgets || [],
      updatedAt: data.updatedAt,
      createdAt: data.createdAt,
    };
  }
}
