import { Injectable, BadRequestException } from '@nestjs/common';
import { JsonSchemaValidator, jsonSchemaValidator } from '@inkflow/shared-utils';

/**
 * 主题配置 Schema 验证服务
 */
@Injectable()
export class ThemeSchemaValidatorService {
  constructor() {
    this.registerSchemas();
  }

  /**
   * 注册所有主题配置 Schema
   */
  private registerSchemas(): void {
    // 注册璞玉主题配置 Schema
    jsonSchemaValidator.registerSchema('puyu-theme-config', this.getPuyuThemeSchema());
    
    // 注册首页模块 Schema
    jsonSchemaValidator.registerSchema('home-page-modules', this.getHomePageModulesSchema());
    
    // 注册侧边栏 Widgets Schema
    jsonSchemaValidator.registerSchema('sidebar-widgets', this.getSidebarWidgetsSchema());
  }

  /**
   * 验证主题配置
   */
  validateThemeConfig(config: any): { valid: boolean; errors?: string[] } {
    return jsonSchemaValidator.validate('puyu-theme-config', config);
  }

  /**
   * 验证首页模块配置
   */
  validateHomePageModules(modules: any): { valid: boolean; errors?: string[] } {
    return jsonSchemaValidator.validate('home-page-modules', modules);
  }

  /**
   * 验证侧边栏 Widgets 配置
   */
  validateSidebarWidgets(widgets: any): { valid: boolean; errors?: string[] } {
    return jsonSchemaValidator.validate('sidebar-widgets', widgets);
  }

  /**
   * 璞玉主题配置 Schema（嵌套结构）
   */
  private getPuyuThemeSchema(): any {
    return {
      type: 'object',
      properties: {
        // 颜色配置（嵌套对象）
        colors: {
          type: 'object',
          properties: {
            primaryBackground: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
            secondaryBackground: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
            headingText: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
            accentColor: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
            borderColor: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
          },
          required: ['primaryBackground', 'secondaryBackground', 'headingText', 'accentColor', 'borderColor'],
          additionalProperties: false,
        },
        
        // 排版配置（嵌套对象）
        typography: {
          type: 'object',
          properties: {
            fontStack: { type: 'string' },
            customFontCss: { type: 'string', nullable: true },
            baseFontSize: { type: 'number', minimum: 12, maximum: 24 },
            baseLineHeight: { type: 'number', minimum: 1.2, maximum: 2.5 },
            headingStyle: { type: 'string', enum: ['CLASSIC', 'MODERN'] },
          },
          required: ['fontStack', 'baseFontSize', 'baseLineHeight', 'headingStyle'],
          additionalProperties: false,
        },
        
        // 布局与动效配置（嵌套对象）
        layout: {
          type: 'object',
          properties: {
            contentMaxWidth: { type: 'number', minimum: 600, maximum: 1200 },
            sidebarEnabled: { type: 'boolean' },
            borderRadius: { type: 'number', minimum: 0, maximum: 20 },
            shadowIntensity: { type: 'string', enum: ['NONE', 'SUBTLE', 'MEDIUM'] },
            transitionSpeed: { type: 'number', minimum: 0, maximum: 1000 },
            hoverEffect: { type: 'string', enum: ['NONE', 'LIFT_SHADOW', 'SCALE'] },
            smoothScrollEnabled: { type: 'boolean' },
          },
          required: ['contentMaxWidth', 'sidebarEnabled', 'borderRadius', 'shadowIntensity', 'transitionSpeed', 'hoverEffect', 'smoothScrollEnabled'],
          additionalProperties: false,
        },
        
        // 模块化配置
        postListModules: {
          type: 'array',
          items: { type: 'object' },
        },
        homePageModules: {
          type: 'array',
          items: { type: 'object' },
          nullable: true,
        },
        sidebarWidgets: {
          type: 'array',
          items: { type: 'object' },
          nullable: true,
        },
      },
      required: ['colors', 'typography', 'layout', 'postListModules'],
      additionalProperties: true,
    };
  }

  /**
   * 首页模块配置 Schema
   */
  private getHomePageModulesSchema(): any {
    return {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'FeaturedContentGrid',
              'SectionModule',
              'PostList',
              'AdModule',
              'CustomHTMLModule',
            ],
          },
          settings: { type: 'object' },
          order: { type: 'number', minimum: 0 },
        },
        required: ['type', 'settings', 'order'],
        additionalProperties: false,
      },
    };
  }

  /**
   * 侧边栏 Widgets 配置 Schema
   */
  private getSidebarWidgetsSchema(): any {
    return {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'TopPosts',
              'MembershipBlock',
              'EmailSubscription',
              'SocialShare',
              'AdSlot',
              'RecentPosts',
              'CategoriesList',
            ],
          },
          settings: { type: 'object' },
          order: { type: 'number', minimum: 0 },
        },
        required: ['type', 'settings', 'order'],
        additionalProperties: false,
      },
    };
  }
}
