import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { SiteSettingsService } from './site-settings.service';
import { SiteSettings } from './entities/site-settings.entity';
import { SaveSiteSettingsInput } from './dto/save-site-settings.input';

@Resolver(() => SiteSettings)
export class SiteSettingsResolver {
  constructor(private readonly siteSettingsService: SiteSettingsService) {}

  // ==================== 基本设置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取网站基本设置',
  })
  async siteSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSiteSettings();
  }

  @Mutation(() => SiteSettings, {
    description: '保存网站基本设置',
  })
  async saveSiteSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSiteSettings(input);
  }

  // ==================== SEO 设置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取 SEO 设置',
  })
  async seoSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('seo_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存 SEO 设置',
  })
  async saveSeoSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('seo_settings', input.settings);
  }

  // ==================== 邮件服务设置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取邮件服务设置',
  })
  async emailSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('email_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存邮件服务设置',
  })
  async saveEmailSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('email_settings', input.settings);
  }

  // ==================== 支付配置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取支付配置',
  })
  async paymentSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('payment_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存支付配置',
  })
  async savePaymentSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('payment_settings', input.settings);
  }

  // ==================== 导航配置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取导航配置',
  })
  async navigationSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('navigation_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存导航配置',
  })
  async saveNavigationSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('navigation_settings', input.settings);
  }

  // ==================== 首页模块配置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取首页模块配置',
  })
  async homeModulesSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('home_modules_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存首页模块配置',
  })
  async saveHomeModulesSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('home_modules_settings', input.settings);
  }

  // ==================== Widget 配置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取 Widget 配置',
  })
  async widgetSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('widget_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存 Widget 配置',
  })
  async saveWidgetSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('widget_settings', input.settings);
  }

  // ==================== 社交管理配置 ====================

  @Query(() => SiteSettings, {
    nullable: true,
    description: '获取社交管理配置',
  })
  async socialSettings(): Promise<SiteSettings | null> {
    return this.siteSettingsService.getSettings('social_settings');
  }

  @Mutation(() => SiteSettings, {
    description: '保存社交管理配置',
  })
  async saveSocialSettings(
    @Args('input') input: SaveSiteSettingsInput,
  ): Promise<SiteSettings> {
    return this.siteSettingsService.saveSettings('social_settings', input.settings);
  }
}
