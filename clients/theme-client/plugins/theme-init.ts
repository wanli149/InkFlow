/**
 * 主题初始化插件
 * 在应用启动时初始化主题配置，确保SSR和客户端状态一致
 * 
 * 依赖：apollo-client 插件必须先执行
 */
export default defineNuxtPlugin({
  name: 'theme-init',
  dependsOn: ['apollo-client'], // 依赖 Apollo Client
  async setup() {
    // 只在客户端执行主题初始化
    if (import.meta.client) {
      const { useThemeStore } = await import('~/stores/theme');
      const themeStore = useThemeStore();
      
      // 初始化默认配置，避免SSR不匹配
      themeStore.initializeDefaults();
      
      // 异步加载主题配置，不阻塞渲染
      await nextTick();
      
      try {
        const { useTheme } = await import('~/composables/useTheme');
        const { loadTheme } = useTheme();
        // 不等待加载完成，避免阻塞
        loadTheme().catch(error => {
          console.warn('[Theme Plugin] Failed to load theme config:', error);
        });
      } catch (error) {
        console.warn('[Theme Plugin] Failed to initialize theme:', error);
      }
    }
  },
});