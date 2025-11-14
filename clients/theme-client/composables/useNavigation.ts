import { gql } from '@apollo/client/core';

export interface NavItem {
  id: string;
  type: 'link' | 'dropdown' | 'pages' | 'external';
  label: string;
  url?: string;
  icon?: string;
  target?: '_self' | '_blank';
  order: number;
  visible: boolean;
  children?: NavItem[];
}

export interface FooterColumn {
  id: string;
  title: string;
  type: 'links' | 'friend-links' | 'custom' | 'qrcode';
  order: number;
  visible: boolean;
  width?: 'auto' | 'sm' | 'md' | 'lg';
  links?: Array<{
    id: string;
    label: string;
    url: string;
    icon?: string;
    target?: '_self' | '_blank';
    order: number;
    visible: boolean;
  }>;
  qrCode?: {
    image: string;
    description?: string;
    enlargeable?: boolean;
  };
}

export interface NavigationConfig {
  header: {
    items: NavItem[];
    style?: any;
  };
  announcement?: {
    enabled: boolean;
    content: string;
    link?: string;
    dismissible: boolean;
    showIcon: boolean;
    icon?: string;
    style: any;
  };
  footer: {
    layout?: string;
    columns: FooterColumn[];
    style?: any;
    showSocialMedia: boolean;
    showFriendLinks: boolean;
    showCopyright?: boolean;
    showBeian?: boolean;
  };
  mobile: {
    menuStyle: 'slide' | 'overlay' | 'push' | 'bottom-sheet';
    showSearch: boolean;
    showSocialMedia: boolean;
    hamburgerStyle?: string;
  };
}

export const useNavigation = () => {
  const config = ref<NavigationConfig | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const GET_NAVIGATION_SETTINGS = gql`
    query GetNavigationSettings {
      navigationSettings {
        id
        key
        settings
      }
    }
  `;

  const GET_PAGE_TREE = gql`
    query GetPageTree {
      pageTree {
        id
        title
        slug
        order
        children {
          id
          title
          slug
          order
        }
      }
    }
  `;

  const loadNavigation = async () => {
    loading.value = true;
    error.value = null;

    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;

      if (!apolloClient) {
        throw new Error('Apollo 客户端未初始化');
      }

      // 获取导航配置
      const result = await apolloClient.query({
        query: GET_NAVIGATION_SETTINGS,
        fetchPolicy: 'cache-first',
      });

      if (result.data?.navigationSettings?.settings) {
        config.value = result.data.navigationSettings.settings;
      }
    } catch (err: any) {
      error.value = err.message || '加载导航配置失败';
      console.error('Load navigation error:', err);
    } finally {
      loading.value = false;
    }
  };

  const loadPages = async () => {
    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;

      if (!apolloClient) {
        return [];
      }

      const result = await apolloClient.query({
        query: GET_PAGE_TREE,
        fetchPolicy: 'cache-first',
      });

      return result.data?.pageTree || [];
    } catch (err: any) {
      console.error('Load pages error:', err);
      return [];
    }
  };

  // 获取可见的头部导航项
  const visibleHeaderItems = computed(() => {
    if (!config.value?.header?.items) return [];
    return config.value.header.items
      .filter(item => item.visible)
      .sort((a, b) => a.order - b.order);
  });

  // 获取可见的页脚列
  const visibleFooterColumns = computed(() => {
    if (!config.value?.footer?.columns) return [];
    return config.value.footer.columns
      .filter(col => col.visible)
      .sort((a, b) => a.order - b.order);
  });

  return {
    config,
    loading,
    error,
    loadNavigation,
    loadPages,
    visibleHeaderItems,
    visibleFooterColumns,
  };
};
