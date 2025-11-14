import { computed, watch, onMounted } from 'vue';
import type { ThemeConfigJson } from '~/types/theme';
import { ShadowIntensity } from '~/types/theme';
import { useThemeStore } from '~/stores/theme';

/**
 * 主题配置 Composable
 * 负责将 ThemeSettings JSON 配置映射到 CSS Variables
 */
export const useThemeConfig = () => {
  const themeStore = useThemeStore();
  const config = computed(() => themeStore.config);

  /**
   * 将配置应用到 CSS Variables
   */
  const applyCSSVariables = (themeConfig: ThemeConfigJson) => {
    if (!import.meta.client) return;

    const root = document.documentElement;

    // 颜色配置
    root.style.setProperty('--puyu-primary-background', themeConfig.colors.primaryBackground);
    root.style.setProperty('--puyu-secondary-background', themeConfig.colors.secondaryBackground);
    root.style.setProperty('--puyu-heading-text', themeConfig.colors.headingText);
    root.style.setProperty('--puyu-accent-color', themeConfig.colors.accentColor);
    root.style.setProperty('--puyu-border-color', themeConfig.colors.borderColor);

    // 排版配置
    const fontStackMap: Record<string, string> = {
      'system-serif': 'Georgia, "Times New Roman", serif',
      'inter-pingfang': 'Inter, "PingFang SC", "Helvetica Neue", Arial, sans-serif',
      'custom': themeConfig.typography.customFontCss || 'Georgia, serif',
    };
    const actualFontStack = fontStackMap[themeConfig.typography.fontStack] || themeConfig.typography.fontStack;
    root.style.setProperty('--puyu-font-stack', actualFontStack);
    root.style.setProperty('--puyu-base-font-size', `${themeConfig.typography.baseFontSize}px`);
    root.style.setProperty('--puyu-base-line-height', themeConfig.typography.baseLineHeight.toString());

    // 布局配置
    root.style.setProperty('--puyu-content-max-width', `${themeConfig.layout.contentMaxWidth}px`);
    root.style.setProperty('--puyu-border-radius', `${themeConfig.layout.borderRadius}px`);
    root.style.setProperty('--puyu-transition-speed', `${themeConfig.layout.transitionSpeed}ms`);

    // 阴影强度
    const shadowMap = {
      [ShadowIntensity.NONE]: 'none',
      [ShadowIntensity.SUBTLE]: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      [ShadowIntensity.MEDIUM]: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    };
    root.style.setProperty('--puyu-shadow-intensity', shadowMap[themeConfig.layout.shadowIntensity] || 'none');

    // 平滑滚动
    if (themeConfig.layout.smoothScrollEnabled) {
      root.style.setProperty('scroll-behavior', 'smooth');
    } else {
      root.style.setProperty('scroll-behavior', 'auto');
    }

    // 自定义字体 CSS
    if (themeConfig.typography.customFontCss) {
      injectCustomFontCSS(themeConfig.typography.customFontCss || '');
    }
  };

  /**
   * 注入自定义字体 CSS
   */
  const injectCustomFontCSS = (css: string) => {
    if (!import.meta.client) return;

    // 移除旧的自定义字体样式
    const oldStyle = document.getElementById('puyu-custom-font');
    if (oldStyle) {
      oldStyle.remove();
    }

    // 添加新的自定义字体样式
    const style = document.createElement('style');
    style.id = 'puyu-custom-font';
    style.textContent = css;
    document.head.appendChild(style);
  };

  /**
   * 获取 hover 效果类名
   */
  const getHoverEffectClass = computed(() => {
    return `hover-effect-${config.value.layout.hoverEffect.toLowerCase().replace('_', '-')}`;
  });

  /**
   * 获取标题样式类名
   */
  const getHeadingStyleClass = computed(() => {
    return `heading-style-${config.value.typography.headingStyle.toLowerCase()}`;
  });

  /**
   * 热更新主题配置
   */
  const hotReloadTheme = (newConfig: ThemeConfigJson) => {
    const themeStore = useThemeStore();
    themeStore.setConfig(newConfig);
    applyCSSVariables(newConfig);
    console.log('[Theme] Hot reload applied');
  };

  /**
   * 重置主题配置
   */
  const resetTheme = () => {
    const themeStore = useThemeStore();
    themeStore.reset();
    applyCSSVariables(config.value);
    console.log('[Theme] Reset to default');
  };

  // 监听配置变化，自动应用 CSS Variables
  watch(
    config,
    (newConfig) => {
      applyCSSVariables(newConfig);
    },
    { deep: true, immediate: true }
  );

  // 组件挂载时应用配置
  onMounted(() => {
    applyCSSVariables(config.value);
  });

  return {
    config,
    applyCSSVariables,
    hotReloadTheme,
    resetTheme,
    getHoverEffectClass,
    getHeadingStyleClass,
  };
};
