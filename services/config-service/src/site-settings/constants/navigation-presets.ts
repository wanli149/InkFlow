/**
 * 导航样式预设模板
 */

export interface NavigationStylePreset {
  id: string;
  name: string;
  description: string;
  preview?: string;
  style: {
    preset: string;
    layout: string;
    height: string;
    maxWidth: string;
    background: any;
    border: any;
    shadow: any;
    sticky: any;
    animation: any;
    typography: any;
    colors: any;
  };
}

export const NAVIGATION_STYLE_PRESETS: NavigationStylePreset[] = [
  {
    id: 'default',
    name: '默认样式',
    description: '经典的导航栏样式，适合大多数网站',
    style: {
      preset: 'default',
      layout: 'horizontal',
      height: 'normal',
      maxWidth: 'container',
      background: {
        type: 'solid',
        color: '#ffffff',
        opacity: 1,
        blurIntensity: 10,
      },
      border: {
        enabled: true,
        position: 'bottom',
        color: '#e5e7eb',
        width: 1,
      },
      shadow: {
        enabled: false,
        size: 'sm',
      },
      sticky: {
        enabled: true,
        hideOnScrollDown: false,
        showOnScrollUp: true,
        shrinkOnScroll: false,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'underline',
        dropdownTransition: 'fade',
        duration: 200,
      },
      typography: {
        fontSize: 'base',
        fontWeight: 'medium',
        textTransform: 'none',
        letterSpacing: 'normal',
      },
      colors: {
        text: '#1f2937',
        textHover: '#3b82f6',
        textActive: '#2563eb',
        accent: '#3b82f6',
      },
    },
  },
  {
    id: 'centered',
    name: '居中样式',
    description: 'Logo 和导航项居中对齐，简洁优雅',
    style: {
      preset: 'centered',
      layout: 'horizontal',
      height: 'large',
      maxWidth: 'container',
      background: {
        type: 'solid',
        color: '#ffffff',
        opacity: 1,
      },
      border: {
        enabled: true,
        position: 'bottom',
        color: '#e5e7eb',
        width: 1,
      },
      shadow: {
        enabled: true,
        size: 'sm',
      },
      sticky: {
        enabled: true,
        hideOnScrollDown: false,
        showOnScrollUp: true,
        shrinkOnScroll: true,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'background',
        dropdownTransition: 'slide',
        duration: 250,
      },
      typography: {
        fontSize: 'base',
        fontWeight: 'medium',
        textTransform: 'uppercase',
        letterSpacing: 'wide',
      },
      colors: {
        text: '#374151',
        textHover: '#111827',
        textActive: '#000000',
        accent: '#3b82f6',
      },
    },
  },
  {
    id: 'split',
    name: '分离样式',
    description: 'Logo 和导航项分离布局，现代感强',
    style: {
      preset: 'split',
      layout: 'horizontal',
      height: 'normal',
      maxWidth: 'full',
      background: {
        type: 'solid',
        color: '#ffffff',
        opacity: 1,
      },
      border: {
        enabled: false,
        position: 'none',
      },
      shadow: {
        enabled: true,
        size: 'md',
      },
      sticky: {
        enabled: true,
        hideOnScrollDown: true,
        showOnScrollUp: true,
        shrinkOnScroll: false,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'scale',
        dropdownTransition: 'scale',
        duration: 200,
      },
      typography: {
        fontSize: 'base',
        fontWeight: 'semibold',
        textTransform: 'none',
        letterSpacing: 'normal',
      },
      colors: {
        text: '#1f2937',
        textHover: '#3b82f6',
        textActive: '#2563eb',
        accent: '#3b82f6',
      },
    },
  },
  {
    id: 'minimal',
    name: '极简样式',
    description: '极简设计，突出内容',
    style: {
      preset: 'minimal',
      layout: 'horizontal',
      height: 'compact',
      maxWidth: 'container',
      background: {
        type: 'transparent',
        opacity: 0,
      },
      border: {
        enabled: false,
        position: 'none',
      },
      shadow: {
        enabled: false,
      },
      sticky: {
        enabled: false,
        hideOnScrollDown: false,
        showOnScrollUp: false,
        shrinkOnScroll: false,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'underline',
        dropdownTransition: 'fade',
        duration: 150,
      },
      typography: {
        fontSize: 'sm',
        fontWeight: 'normal',
        textTransform: 'none',
        letterSpacing: 'normal',
      },
      colors: {
        text: '#6b7280',
        textHover: '#111827',
        textActive: '#000000',
        accent: '#000000',
      },
    },
  },
  {
    id: 'modern',
    name: '现代样式',
    description: '毛玻璃效果，科技感十足',
    style: {
      preset: 'modern',
      layout: 'horizontal',
      height: 'normal',
      maxWidth: 'container',
      background: {
        type: 'blur',
        color: '#ffffff',
        opacity: 0.8,
        blurIntensity: 20,
      },
      border: {
        enabled: true,
        position: 'bottom',
        color: 'rgba(255, 255, 255, 0.2)',
        width: 1,
      },
      shadow: {
        enabled: true,
        size: 'lg',
        color: 'rgba(0, 0, 0, 0.05)',
      },
      sticky: {
        enabled: true,
        hideOnScrollDown: false,
        showOnScrollUp: true,
        shrinkOnScroll: false,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'glow',
        dropdownTransition: 'scale',
        duration: 300,
      },
      typography: {
        fontSize: 'base',
        fontWeight: 'medium',
        textTransform: 'none',
        letterSpacing: 'normal',
      },
      colors: {
        text: '#1f2937',
        textHover: '#3b82f6',
        textActive: '#2563eb',
        accent: '#3b82f6',
      },
    },
  },
  {
    id: 'classic',
    name: '经典样式',
    description: '传统博客风格，稳重大气',
    style: {
      preset: 'classic',
      layout: 'horizontal',
      height: 'large',
      maxWidth: 'narrow',
      background: {
        type: 'gradient',
        gradient: {
          from: '#f9fafb',
          to: '#ffffff',
          direction: 'to-b',
        },
        opacity: 1,
      },
      border: {
        enabled: true,
        position: 'both',
        color: '#d1d5db',
        width: 1,
      },
      shadow: {
        enabled: false,
      },
      sticky: {
        enabled: false,
        hideOnScrollDown: false,
        showOnScrollUp: false,
        shrinkOnScroll: false,
        offset: 0,
      },
      animation: {
        enabled: true,
        itemHover: 'background',
        dropdownTransition: 'fade',
        duration: 200,
      },
      typography: {
        fontSize: 'lg',
        fontWeight: 'semibold',
        textTransform: 'capitalize',
        letterSpacing: 'normal',
      },
      colors: {
        text: '#374151',
        textHover: '#1f2937',
        textActive: '#111827',
        accent: '#6b7280',
      },
    },
  },
];

export const FOOTER_LAYOUT_PRESETS = [
  {
    id: 'multi-column',
    name: '多列布局',
    description: '传统的多列页脚布局',
    columns: 4,
  },
  {
    id: 'centered',
    name: '居中布局',
    description: '内容居中对齐',
    columns: 1,
  },
  {
    id: 'minimal',
    name: '极简布局',
    description: '只显示必要信息',
    columns: 1,
  },
  {
    id: 'split',
    name: '分离布局',
    description: '左右分离的布局',
    columns: 2,
  },
];
