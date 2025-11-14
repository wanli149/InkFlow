/**
 * 主题效果默认配置
 */

export const themeEffectsDefaults = {
  animations: {
    enabled: true,
    scrollAnimations: {
      enabled: true,
      effect: 'fade-up',
      duration: 600,
      delay: 100,
      threshold: 0.1,
    },
    staggerAnimations: {
      enabled: true,
      delay: 50,
    },
    microInteractions: {
      enabled: true,
      buttonRipple: true,
      inputFocus: true,
      linkHover: true,
    },
    parallaxEffect: {
      enabled: false, // 默认关闭，保持简约
      intensity: 0.3,
    },
  },
  cardEffects: {
    hoverEffect: 'lift', // 默认使用简单的上浮效果
    hoverIntensity: 'subtle',
    shadowOnHover: true,
    transformDuration: 300,
  },
  performance: {
    reducedMotion: false,
    lazyLoadImages: true,
    prefetchLinks: true,
  },
  pwa: {
    enabled: false,
    name: 'InkFlow 博客',
    shortName: 'InkFlow',
    description: '现代化的博客系统',
    themeColor: '#3A5F5B',
    backgroundColor: '#F8F7F2',
    offlineMode: true,
    installPrompt: true,
  },
  monitoring: {
    enabled: false,
    collectWebVitals: true,
    reportEndpoint: '',
    sampleRate: 0.1,
  },
};
