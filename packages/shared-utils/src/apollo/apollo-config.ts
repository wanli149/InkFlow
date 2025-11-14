import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { InMemoryCache, InMemoryCacheConfig } from '@apollo/client/core';

/**
 * Apollo Client 配置工厂
 * 提供统一的 Apollo Client 配置
 */

export interface ApolloConfigOptions {
  /**
   * Token 存储键名
   */
  tokenKey?: string;
  
  /**
   * 是否为服务端渲染
   */
  isServer?: boolean;
  
  /**
   * 认证失败时的回调
   */
  onAuthError?: () => void;
  
  /**
   * 获取 Token 的自定义函数
   */
  getToken?: () => string | null;
}

/**
 * 创建认证 Link
 */
export function createAuthLink(options: ApolloConfigOptions = {}) {
  const { tokenKey = 'auth_token', isServer = false, getToken } = options;

  return setContext((_, { headers }) => {
    let token = '';

    if (getToken) {
      token = getToken() || '';
    } else if (!isServer && typeof window !== 'undefined') {
      // 客户端：从 localStorage 获取
      token = localStorage.getItem(tokenKey) || '';
    }

    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : '',
      },
    };
  });
}

/**
 * 创建错误处理 Link
 */
export function createErrorLink(options: ApolloConfigOptions = {}) {
  const { tokenKey = 'auth_token', onAuthError } = options;

  return onError((errorResponse: any) => {
    const { graphQLErrors, networkError } = errorResponse;
    
    if (graphQLErrors) {
      graphQLErrors.forEach((error: any) => {
        const { message, locations, path } = error;
        // 开发环境输出详细错误
        if (process.env['NODE_ENV'] === 'development') {
          // eslint-disable-next-line no-console
          console.error(
            `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
          );
        }

        // 处理认证错误
        if (
          message.includes('Unauthorized') ||
          message.includes('Authentication') ||
          message.includes('FORBIDDEN') ||
          message.includes('认证')
        ) {
          // 清除 token
          if (typeof window !== 'undefined') {
            localStorage.removeItem(tokenKey);
            sessionStorage.removeItem(tokenKey);
          }

          // 执行回调
          if (onAuthError) {
            onAuthError();
          }
        }
      });
    }

    if (networkError) {
      if (process.env['NODE_ENV'] === 'development') {
        // eslint-disable-next-line no-console
        console.error(`[Network error]:`, networkError);
      }

      // 处理网络认证错误
      if ('statusCode' in networkError && networkError.statusCode === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(tokenKey);
          sessionStorage.removeItem(tokenKey);
        }

        if (onAuthError) {
          onAuthError();
        }
      }
    }
  });
}

/**
 * 创建默认的缓存配置
 */
export function createDefaultCache(config?: InMemoryCacheConfig): InMemoryCache {
  return new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          // 主题设置使用缓存优先
          themeSettings: {
            merge: true,
          },
          // 文章列表不合并，使用最新数据
          posts: {
            merge: false,
          },
          // 用户信息合并
          me: {
            merge: true,
          },
        },
      },
    },
    ...config,
  });
}

/**
 * 默认的查询选项
 */
export const defaultQueryOptions = {
  watchQuery: {
    fetchPolicy: 'cache-first' as const,
    errorPolicy: 'all' as const,
  },
  query: {
    fetchPolicy: 'cache-first' as const,
    errorPolicy: 'all' as const,
  },
  mutate: {
    errorPolicy: 'all' as const,
  },
};

/**
 * 服务端渲染的查询选项
 */
export const ssrQueryOptions = {
  watchQuery: {
    fetchPolicy: 'network-only' as const,
    errorPolicy: 'all' as const,
  },
  query: {
    fetchPolicy: 'network-only' as const,
    errorPolicy: 'all' as const,
  },
  mutate: {
    errorPolicy: 'all' as const,
  },
};
