import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useThemeStore } from '~/stores/theme';
import { HeadingStyle, ShadowIntensity, HoverEffect } from '~/types/theme';

describe('Theme Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  const createMockSettings = () => ({
    id: 'theme-1',
    themeId: 'puyu',
    configJson: {
      colors: {
        primaryBackground: '#F8F7F2',
        accentColor: '#3A5F5B',
        secondaryBackground: '#FFFFFF',
        headingText: '#1F1F1F',
        borderColor: '#EAEAEA',
      },
      typography: {
        fontStack: 'system-serif',
        baseFontSize: 17,
        baseLineHeight: 1.8,
        headingStyle: HeadingStyle.CLASSIC,
        customFontCss: '',
      },
      layout: {
        contentMaxWidth: 720,
        borderRadius: 6,
        transitionSpeed: 300,
        shadowIntensity: ShadowIntensity.SUBTLE,
        smoothScrollEnabled: true,
        hoverEffect: HoverEffect.LIFT_SHADOW,
        sidebarEnabled: true,
      },
      postListModules: [],
    },
    homePageModules: [],
    sidebarWidgets: [],
    createdAt: new Date('2023-01-01T00:00:00Z'),
    updatedAt: new Date('2023-01-01T00:00:00Z'),
  });

  it('应该正确设置主题配置', () => {
    const store = useThemeStore();
    const mockSettings = createMockSettings();

    store.setSettings(mockSettings);

    expect(store.settings).toEqual(mockSettings);
    expect(store.config).toEqual(mockSettings.configJson);
    expect(store.isLoaded).toBe(true);
    expect(store.themeId).toBe('puyu');
  });

  it('应该正确设置加载状态', () => {
    const store = useThemeStore();

    store.setLoading(true);
    expect(store.loading).toBe(true);

    store.setLoading(false);
    expect(store.loading).toBe(false);
  });

  it('应该正确设置错误状态', () => {
    const store = useThemeStore();

    store.setError('Test error');
    expect(store.error).toBe('Test error');
    expect(store.loading).toBe(false);

    store.clearError();
    expect(store.error).toBeNull();
  });

  it('应该正确重置主题配置', () => {
    const store = useThemeStore();
    const mockSettings = createMockSettings();

    store.setSettings(mockSettings);
    expect(store.settings).not.toBeNull();

    store.reset();
    expect(store.settings).toBeNull();
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('应该通过 getter 获取配置值', () => {
    const store = useThemeStore();
    const mockSettings = createMockSettings();

    store.setSettings(mockSettings);

    expect(store.config.colors.primaryBackground).toBe('#F8F7F2');
    expect(store.config.typography.baseFontSize).toBe(17);
  });
});