import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useThemeConfig } from '~/composables/useThemeConfig';
import { useThemeStore } from '~/stores/theme';

vi.mock('~/stores/theme', () => ({
  useThemeStore: vi.fn(),
}));

describe('useThemeConfig', () => {
  const mockConfig = {
    primaryBackground: '#F8F7F2',
    secondaryBackground: '#FFFFFF',
    headingText: '#1F1F1F',
    accentColor: '#3A5F5B',
    borderColor: '#EAEAEA',
    fontStack: 'system-serif',
    baseFontSize: 17,
    baseLineHeight: 1.8,
    contentMaxWidth: 720,
    borderRadius: 6,
    transitionSpeed: 300,
    shadowIntensity: 'SUBTLE',
    smoothScrollEnabled: true,
    hoverEffect: 'SUBTLE',
    headingStyle: 'ELEGANT',
    customFontCss: '',
    homePageModules: [],
    sidebarWidgets: [],
    postListModules: [],
  };

  beforeEach(() => {
    vi.mocked(useThemeStore).mockReturnValue({
      config: mockConfig,
      setConfig: vi.fn(),
      reset: vi.fn(),
    } as any);
  });

  it('应该正确返回配置对象', () => {
    const { config } = useThemeConfig();
    
    expect(config.value).toEqual(mockConfig);
  });

  it('应该正确生成 hover 效果类名', () => {
    const { getHoverEffectClass } = useThemeConfig();
    
    expect(getHoverEffectClass.value).toBe('hover-effect-subtle');
  });

  it('应该正确生成标题样式类名', () => {
    const { getHeadingStyleClass } = useThemeConfig();
    
    expect(getHeadingStyleClass.value).toBe('heading-style-elegant');
  });

  it('应该提供 applyCSSVariables 方法', () => {
    const { applyCSSVariables } = useThemeConfig();
    
    expect(typeof applyCSSVariables).toBe('function');
  });
});
