import { Injectable, BadRequestException } from '@nestjs/common';
import {
  HeadingStyle,
  ShadowIntensity,
  HoverEffect,
} from '@inkflow/shared-types';

@Injectable()
export class ThemeValidatorService {
  /**
   * 验证主题配置 JSON 的结构和内容
   */
  validateThemeConfig(configJson: any): void {
    if (!configJson || typeof configJson !== 'object') {
      throw new BadRequestException('配置 JSON 必须是一个对象');
    }

    // 验证必需的顶层字段
    this.validateRequiredFields(configJson, [
      'colors',
      'typography',
      'layout',
      'postListModules',
    ]);

    // 验证颜色配置
    this.validateColors(configJson.colors);

    // 验证排版配置
    this.validateTypography(configJson.typography);

    // 验证布局配置
    this.validateLayout(configJson.layout);

    // 验证模块数组
    this.validateModules(configJson.postListModules, 'postListModules');

    // 验证首页模块（如果存在）
    if (configJson.homePageModules) {
      this.validateModules(configJson.homePageModules, 'homePageModules');
    }

    // 验证侧边栏 Widgets（如果存在）
    if (configJson.sidebarWidgets) {
      this.validateModules(configJson.sidebarWidgets, 'sidebarWidgets');
    }
  }

  private validateRequiredFields(obj: any, fields: string[]): void {
    for (const field of fields) {
      if (!(field in obj)) {
        throw new BadRequestException(`缺少必需字段: ${field}`);
      }
    }
  }

  private validateColors(colors: any): void {
    if (!colors || typeof colors !== 'object') {
      throw new BadRequestException('colors 必须是一个对象');
    }

    const requiredColorFields = [
      'primaryBackground',
      'secondaryBackground',
      'headingText',
      'accentColor',
      'borderColor',
    ];

    this.validateRequiredFields(colors, requiredColorFields);

    // 验证颜色格式（简单的十六进制或 RGB 检查）
    for (const field of requiredColorFields) {
      const color = colors[field];
      if (typeof color !== 'string' || !this.isValidColor(color)) {
        throw new BadRequestException(
          `${field} 必须是有效的颜色值（十六进制或 RGB）`,
        );
      }
    }
  }

  private validateTypography(typography: any): void {
    if (!typography || typeof typography !== 'object') {
      throw new BadRequestException('typography 必须是一个对象');
    }

    const requiredFields = [
      'fontStack',
      'baseFontSize',
      'baseLineHeight',
      'headingStyle',
    ];

    this.validateRequiredFields(typography, requiredFields);

    // 验证字体大小
    if (
      typeof typography.baseFontSize !== 'number' ||
      typography.baseFontSize < 12 ||
      typography.baseFontSize > 24
    ) {
      throw new BadRequestException('baseFontSize 必须在 12-24 之间');
    }

    // 验证行高
    if (
      typeof typography.baseLineHeight !== 'number' ||
      typography.baseLineHeight < 1.2 ||
      typography.baseLineHeight > 2.5
    ) {
      throw new BadRequestException('baseLineHeight 必须在 1.2-2.5 之间');
    }

    // 验证标题样式枚举
    if (!Object.values(HeadingStyle).includes(typography.headingStyle)) {
      throw new BadRequestException(
        `headingStyle 必须是以下值之一: ${Object.values(HeadingStyle).join(', ')}`,
      );
    }
  }

  private validateLayout(layout: any): void {
    if (!layout || typeof layout !== 'object') {
      throw new BadRequestException('layout 必须是一个对象');
    }

    const requiredFields = [
      'contentMaxWidth',
      'sidebarEnabled',
      'borderRadius',
      'shadowIntensity',
      'transitionSpeed',
      'hoverEffect',
      'smoothScrollEnabled',
    ];

    this.validateRequiredFields(layout, requiredFields);

    // 验证内容宽度
    if (
      typeof layout.contentMaxWidth !== 'number' ||
      layout.contentMaxWidth < 600 ||
      layout.contentMaxWidth > 1200
    ) {
      throw new BadRequestException('contentMaxWidth 必须在 600-1200 之间');
    }

    // 验证布尔值
    if (typeof layout.sidebarEnabled !== 'boolean') {
      throw new BadRequestException('sidebarEnabled 必须是布尔值');
    }

    if (typeof layout.smoothScrollEnabled !== 'boolean') {
      throw new BadRequestException('smoothScrollEnabled 必须是布尔值');
    }

    // 验证边框圆角
    if (
      typeof layout.borderRadius !== 'number' ||
      layout.borderRadius < 0 ||
      layout.borderRadius > 20
    ) {
      throw new BadRequestException('borderRadius 必须在 0-20 之间');
    }

    // 验证过渡速度
    if (
      typeof layout.transitionSpeed !== 'number' ||
      layout.transitionSpeed < 0 ||
      layout.transitionSpeed > 1000
    ) {
      throw new BadRequestException('transitionSpeed 必须在 0-1000 之间');
    }

    // 验证阴影强度枚举
    if (!Object.values(ShadowIntensity).includes(layout.shadowIntensity)) {
      throw new BadRequestException(
        `shadowIntensity 必须是以下值之一: ${Object.values(ShadowIntensity).join(', ')}`,
      );
    }

    // 验证悬停效果枚举
    if (!Object.values(HoverEffect).includes(layout.hoverEffect)) {
      throw new BadRequestException(
        `hoverEffect 必须是以下值之一: ${Object.values(HoverEffect).join(', ')}`,
      );
    }
  }

  public validateModules(modules: any, fieldName: string): void {
    if (!Array.isArray(modules)) {
      throw new BadRequestException(`${fieldName} 必须是一个数组`);
    }

    for (let i = 0; i < modules.length; i++) {
      const module = modules[i];

      if (!module || typeof module !== 'object') {
        throw new BadRequestException(
          `${fieldName}[${i}] 必须是一个对象`,
        );
      }

      // 验证必需字段
      if (!module.type || typeof module.type !== 'string') {
        throw new BadRequestException(
          `${fieldName}[${i}].type 必须是字符串`,
        );
      }

      if (!module.settings || typeof module.settings !== 'object') {
        throw new BadRequestException(
          `${fieldName}[${i}].settings 必须是对象`,
        );
      }

      if (typeof module.order !== 'number') {
        throw new BadRequestException(
          `${fieldName}[${i}].order 必须是数字`,
        );
      }
    }
  }

  private isValidColor(color: string): boolean {
    // 简单的颜色格式验证
    // 支持十六进制 (#RGB, #RRGGBB) 和 RGB/RGBA
    const hexPattern = /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/;
    const rgbPattern = /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)$/;

    return hexPattern.test(color) || rgbPattern.test(color);
  }
}
