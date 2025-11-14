import gql from 'graphql-tag';
import { useThemeStore } from '~/stores/theme';

const GET_THEME_SETTINGS = gql`
  query GetThemeSettings($themeId: String!) {
    themeSettings(themeId: $themeId) {
      id
      themeId
      configJson {
        colors {
          primaryBackground
          secondaryBackground
          headingText
          accentColor
          borderColor
        }
        typography {
          fontStack
          customFontCss
          baseFontSize
          baseLineHeight
          headingStyle
        }
        layout {
          contentMaxWidth
          sidebarEnabled
          borderRadius
          shadowIntensity
          transitionSpeed
          hoverEffect
          smoothScrollEnabled
        }
        postListModules {
          type
          settings
          order
        }
      }
      homePageModules {
        type
        settings
        order
      }
      sidebarWidgets {
        type
        settings
        order
      }
      updatedAt
    }
  }
`;

/**
 * 主题加载 Composable
 */
export const useTheme = () => {
  const themeStore = useThemeStore();
  const config = useRuntimeConfig();
  const themeId = config.public.themeId as string;

  /**
   * 保存主题配置到缓存
   */
  const cacheThemeSettings = (settings: any) => {
    if (!import.meta.client) return;
    
    try {
      localStorage.setItem(`theme_${themeId}`, JSON.stringify(settings));
      localStorage.setItem(`theme_${themeId}_timestamp`, Date.now().toString());
    } catch (err) {
      console.error('[Theme] Failed to cache settings:', err);
    }
  };

  /**
   * 清除主题配置缓存
   */
  const clearThemeCache = () => {
    if (!import.meta.client) return;
    
    try {
      localStorage.removeItem(`theme_${themeId}`);
      localStorage.removeItem(`theme_${themeId}_timestamp`);
    } catch (err) {
      console.error('[Theme] Failed to clear cache:', err);
    }
  };

  /**
   * 加载主题配置
   */
  const loadTheme = async (forceRefresh = false) => {
    try {
      themeStore.setLoading(true);
      
      // 如果强制刷新，清除缓存
      if (forceRefresh) {
        clearThemeCache();
      }

      // 获取 Apollo Client
      const { $apolloClient } = useNuxtApp();
      
      if (!$apolloClient) {
        throw new Error('Apollo Client not initialized');
      }
      
      const { data, error } = await $apolloClient.query({
        query: GET_THEME_SETTINGS,
        variables: { themeId },
        fetchPolicy: forceRefresh ? 'network-only' : 'cache-first',
      });

      if (error) {
        throw error;
      }

      if (data?.themeSettings) {
        const settings = data.themeSettings;
        themeStore.setSettings(settings);
        
        // 缓存配置
        cacheThemeSettings(settings);
        
        console.log('[Theme] Loaded from API');
      }
      
      themeStore.setLoading(false);
    } catch (err: any) {
      console.error('[Theme] Failed to load theme settings:', err);
      themeStore.setError(err.message || 'Failed to load theme');
      themeStore.setLoading(false);
    }
  };

  /**
   * 刷新主题配置
   */
  const refreshTheme = async () => {
    await loadTheme(true);
  };

  /**
   * 监听主题配置更新（通过 WebSocket 或轮询）
   */
  const watchThemeUpdates = () => {
    // 可以在这里实现 WebSocket 监听或定期轮询
    // 当检测到主题配置更新时，自动刷新
  };

  return {
    loadTheme,
    refreshTheme,
    clearThemeCache,
    watchThemeUpdates,
    loading: computed(() => themeStore.loading),
    error: computed(() => themeStore.error),
    settings: computed(() => themeStore.settings),
  };
};
