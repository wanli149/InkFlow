import type { ThemeConfigJson } from '~/types/theme';
import { HeadingStyle, ShadowIntensity, HoverEffect } from '~/types/theme';

/**
 * 主题配置验证 Composable
 */
export const useThemeValidator = () => {
  /**
   * 验证颜色值是否有效
   */
  const isValidColor = (color: string): boolean => {
    // 支持 hex、rgb、rgba、hsl、hsla 格式
    const colorRegex = /^(#[0-9A-Fa-f]{3,8}|rgb\(|rgba\(|hsl\(|hsla\()/;
    return colorRegex.test(color);
  };

  /**
   * 验证数值范围
   */
  const isInRange = (value: number, min: number, max: number): boolean => {
    return value >= min && value <= max;
  };

  /**
   * 验证主题配置
   */
  const validateThemeConfig = (config: ThemeConfigJson): {
    valid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    // 验证颜色配置
    if (!isValidColor(config.colors.primaryBackground)) {
      errors.push('主背景色格式无效');
    }
    if (!isValidColor(config.colors.secondaryBackground)) {
      errors.push('次背景色格式无效');
    }
    if (!isValidColor(config.colors.headingText)) {
      errors.push('标题文字颜色格式无效');
    }
    if (!isValidColor(config.colors.accentColor)) {
      errors.push('强调色格式无效');
    }
    if (!isValidColor(config.colors.borderColor)) {
      errors.push('边框颜色格式无效');
    }

    // 验证排版配置
    if (!config.typography.fontStack || config.typography.fontStack.trim() === '') {
      errors.push('字体栈不能为空');
    }
    if (!isInRange(config.typography.baseFontSize, 12, 24)) {
      errors.push('基础字号必须在 12-24px 之间');
    }
    if (!isInRange(config.typography.baseLineHeight, 1.2, 2.5)) {
      errors.push('基础行高必须在 1.2-2.5 之间');
    }
    if (!Object.values(HeadingStyle).includes(config.typography.headingStyle)) {
      errors.push('标题样式无效');
    }

    // 验证布局配置
    if (!isInRange(config.layout.contentMaxWidth, 600, 1200)) {
      errors.push('内容最大宽度必须在 600-1200px 之间');
    }
    if (!isInRange(config.layout.borderRadius, 0, 20)) {
      errors.push('圆角大小必须在 0-20px 之间');
    }
    if (!Object.values(ShadowIntensity).includes(config.layout.shadowIntensity)) {
      errors.push('阴影强度无效');
    }
    if (!isInRange(config.layout.transitionSpeed, 0, 1000)) {
      errors.push('过渡速度必须在 0-1000ms 之间');
    }
    if (!Object.values(HoverEffect).includes(config.layout.hoverEffect)) {
      errors.push('悬停效果无效');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  };

  /**
   * 清理和规范化配置
   */
  const sanitizeThemeConfig = (config: Partial<ThemeConfigJson>): Partial<ThemeConfigJson> => {
    const sanitized: Partial<ThemeConfigJson> = { ...config };

    // 清理颜色值
    if (sanitized.colors?.primaryBackground) {
      sanitized.colors.primaryBackground = sanitized.colors.primaryBackground.trim();
    }
    if (sanitized.colors?.secondaryBackground) {
      sanitized.colors.secondaryBackground = sanitized.colors.secondaryBackground.trim();
    }
    if (sanitized.colors?.headingText) {
      sanitized.colors.headingText = sanitized.colors.headingText.trim();
    }
    if (sanitized.colors?.accentColor) {
      sanitized.colors.accentColor = sanitized.colors.accentColor.trim();
    }
    if (sanitized.colors?.borderColor) {
      sanitized.colors.borderColor = sanitized.colors.borderColor.trim();
    }

    // 清理字体栈
    if (sanitized.typography?.fontStack) {
      sanitized.typography.fontStack = sanitized.typography.fontStack.trim();
    }

    // 限制数值范围
    if (sanitized.typography?.baseFontSize !== undefined) {
      sanitized.typography.baseFontSize = Math.max(12, Math.min(24, sanitized.typography.baseFontSize));
    }
    if (sanitized.typography?.baseLineHeight !== undefined) {
      sanitized.typography.baseLineHeight = Math.max(1.2, Math.min(2.5, sanitized.typography.baseLineHeight));
    }
    if (sanitized.layout?.contentMaxWidth !== undefined) {
      sanitized.layout.contentMaxWidth = Math.max(600, Math.min(1200, sanitized.layout.contentMaxWidth));
    }
    if (sanitized.layout?.borderRadius !== undefined) {
      sanitized.layout.borderRadius = Math.max(0, Math.min(20, sanitized.layout.borderRadius));
    }
    if (sanitized.layout?.transitionSpeed !== undefined) {
      sanitized.layout.transitionSpeed = Math.max(0, Math.min(1000, sanitized.layout.transitionSpeed));
    }

    return sanitized;
  };

  return {
    validateThemeConfig,
    sanitizeThemeConfig,
    isValidColor,
    isInRange,
  };
};
