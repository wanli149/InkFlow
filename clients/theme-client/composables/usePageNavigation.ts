import { gql } from '@apollo/client/core';

interface PageNavItem {
  id: string;
  title: string;
  slug: string;
  order: number;
  children?: PageNavItem[];
}

export const usePageNavigation = () => {
  const pages = ref<PageNavItem[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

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

  const loadPageNavigation = async () => {
    loading.value = true;
    error.value = null;

    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;

      if (!apolloClient) {
        throw new Error('Apollo 客户端未初始化');
      }

      const result = await apolloClient.query({
        query: GET_PAGE_TREE,
        fetchPolicy: 'network-only', // 总是从网络获取最新数据
      });

      pages.value = result.data?.pageTree || [];
    } catch (err: any) {
      error.value = err.message || '加载页面导航失败';
      console.error('Load page navigation error:', err);
    } finally {
      loading.value = false;
    }
  };

  return {
    pages,
    loading,
    error,
    loadPageNavigation,
  };
};
