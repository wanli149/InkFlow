import { defineStore } from 'pinia';
import type { ThemeSettings, ThemeConfigJson } from '~/types/theme';
import { DEFAULT_THEME_CONFIG } from '~/types/theme';

export const useThemeStore = defineStore('theme', {
  state: () => ({
    settings: null as ThemeSettings | null,
    config: DEFAULT_THEME_CONFIG as ThemeConfigJson,
    effectsConfig: null as any,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    isLoaded: (state) => state.settings !== null,
    themeId: (state) => state.settings?.themeId || 'puyu',
    homePageModules: (state) => state.settings?.homePageModules || [],
    sidebarWidgets: (state) => state.settings?.sidebarWidgets || [],
    isSidebarEnabled: (state) => state.config.layout?.sidebarEnabled ?? true,
  },

  actions: {
    setSettings(settings: ThemeSettings) {
      this.settings = settings;
      this.config = settings.configJson;
      this.error = null;
    },

    setConfig(config: ThemeConfigJson) {
      this.config = config;
    },

    setEffectsConfig(effectsConfig: any) {
      this.effectsConfig = effectsConfig;
    },

    setLoading(loading: boolean) {
      this.loading = loading;
    },

    setError(error: string) {
      this.error = error;
      this.loading = false;
    },

    clearError() {
      this.error = null;
    },

    reset() {
      this.settings = null;
      this.config = DEFAULT_THEME_CONFIG;
      this.loading = false;
      this.error = null;
    },

    initializeDefaults() {
      // 确保SSR和客户端有一致的初始状态
      this.config = { ...DEFAULT_THEME_CONFIG };
      this.loading = false;
      this.error = null;
    },
  },
});
