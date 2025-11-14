import { gql } from '@apollo/client/core';
import { ref, computed } from 'vue';

export interface SiteSettings {
  // 基本信息
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  siteLogo: string;
  siteFavicon?: string;
  language: string;
  timezone: string;
  
  // 内容设置
  postsPerPage: number;
  excerptLength: number;
  commentsEnabled: boolean;
  commentModeration: boolean;
  
  // 社交媒体
  socialMedia?: {
    facebook?: string;
    twitter?: string;
    github?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  
  // 法律与版权
  copyright?: string;
  icpLicense?: string;
  policeRecord?: string;
  
  // 统计代码
  analytics?: {
    googleAnalyticsId?: string;
    baiduAnalyticsId?: string;
    customCode?: string;
  };
}

const SITE_SETTINGS_QUERY = gql`
  query GetSiteSettings {
    siteSettings {
      id
      key
      settings
    }
  }
`;

// 全局状态 - 使用 useState 确保 SSR 和客户端共享状态
const siteSettings = useState<SiteSettings | null>('siteSettings', () => null);
const loading = ref(false);
const error = ref<Error | null>(null);

export function useSiteSettings() {
  const { $apollo } = useNuxtApp();

  // 获取站点设置
  const fetchSiteSettings = async () => {
    // 如果已经在加载中，不重复加载
    if (loading.value) {
      console.log('[Site Settings] Already loading, skipping...');
      return;
    }
    
    // 如果已经有数据，不重复加载（除非明确要求刷新）
    if (siteSettings.value && siteSettings.value.siteName !== 'InkFlow 璞玉主题') {
      console.log('[Site Settings] Already loaded, skipping...');
      return;
    }
    
    loading.value = true;
    error.value = null;

    try {
      // 确保在客户端环境
      if (!import.meta.client) {
        console.log('[Site Settings] Not in client environment, using defaults');
        siteSettings.value = getDefaultSettings();
        return;
      }

      // 尝试多种方式获取 Apollo 客户端
      let apolloClient = ($apollo as any)?.defaultClient;
      
      // 如果第一种方式失败，尝试直接获取
      if (!apolloClient) {
        apolloClient = ($apollo as any)?.clients?.defaultClient;
      }
      
      // 如果还是失败，尝试从 apolloClient 属性获取
      if (!apolloClient) {
        const nuxtApp = useNuxtApp();
        apolloClient = (nuxtApp as any).$apolloClient;
      }
      
      if (!apolloClient) {
        console.warn('[Site Settings] Apollo client not available after all attempts, using defaults');
        console.log('[Site Settings] $apollo:', $apollo);
        siteSettings.value = getDefaultSettings();
        return;
      }
      
      console.log('[Site Settings] Apollo client found, fetching settings...');

      const { data } = await apolloClient.query({
        query: SITE_SETTINGS_QUERY,
        fetchPolicy: 'network-only', // 总是从网络获取最新数据
      });

      if (data?.siteSettings?.settings) {
        siteSettings.value = data.siteSettings.settings;
        console.log('[Site Settings] ✅ Loaded from backend:', data.siteSettings.settings.siteName);
      } else {
        // 使用默认值
        siteSettings.value = getDefaultSettings();
        console.log('[Site Settings] No data from backend, using defaults');
      }
    } catch (err) {
      console.error('[Site Settings] ❌ Failed to fetch:', err);
      error.value = err as Error;
      // 出错时使用默认值
      siteSettings.value = getDefaultSettings();
    } finally {
      loading.value = false;
    }
  };

  // 默认设置
  const getDefaultSettings = (): SiteSettings => ({
    siteName: 'InkFlow 璞玉主题',
    siteDescription: '一个现代化的博客系统',
    siteUrl: 'http://localhost:3000',
    siteLogo: '',
    siteFavicon: '',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
    postsPerPage: 10,
    excerptLength: 200,
    commentsEnabled: true,
    commentModeration: true,
    socialMedia: {},
    copyright: '',
    icpLicense: '',
    policeRecord: '',
    analytics: {},
  });

  // 计算属性
  const siteName = computed(() => siteSettings.value?.siteName || 'InkFlow 璞玉主题');
  const siteDescription = computed(() => siteSettings.value?.siteDescription || '一个现代化的博客系统');
  const siteUrl = computed(() => siteSettings.value?.siteUrl || 'http://localhost:3000');
  const siteLogo = computed(() => siteSettings.value?.siteLogo || '');

  return {
    siteSettings,
    loading,
    error,
    fetchSiteSettings,
    siteName,
    siteDescription,
    siteUrl,
    siteLogo,
  };
}
