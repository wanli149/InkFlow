import { defineNuxtPlugin } from '#app';
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client/core';
import { setContext } from '@apollo/client/link/context';
import { provideApolloClient } from '@vue/apollo-composable';

/**
 * Apollo Client 插件
 * 
 * 功能：
 * 1. 创建 Apollo Client 实例
 * 2. 配置 HTTP 链接
 * 3. 自动添加认证 Token
 * 4. 提供给整个应用使用
 * 
 * 注意：此插件必须在其他使用 Apollo 的插件之前执行
 */
export default defineNuxtPlugin({
  name: 'apollo-client',
  enforce: 'pre', // 确保在其他插件之前执行
  setup(nuxtApp) {
    const config = useRuntimeConfig();
    
    // 创建 HTTP 链接
    const httpLink = createHttpLink({
      uri: config.public.graphqlEndpoint || 'http://localhost:4000/graphql',
      fetch: (uri: RequestInfo | URL, options?: RequestInit) => {
        // 在服务端和客户端都使用标准 fetch
        return fetch(uri, options);
      },
    });

    // 认证链接 - 自动添加 Token
    const authLink = setContext((_, { headers }) => {
      // 从 localStorage 或 cookie 获取 token
      let token = '';
      
      if (process.server) {
        // 服务端：从请求头获取 cookie
        const cookieHeader = nuxtApp.ssrContext?.event?.node?.req?.headers?.cookie || '';
        const authTokenMatch = cookieHeader.match(/auth_token=([^;]+)/);
        token = authTokenMatch ? authTokenMatch[1] : '';
      } else {
        // 客户端：优先从 localStorage 获取，其次从 cookie
        token = localStorage.getItem('auth_token') || '';
        if (!token) {
          const cookieMatch = document.cookie.match(/auth_token=([^;]+)/);
          token = cookieMatch ? cookieMatch[1] : '';
        }
      }
      
      return {
        headers: {
          ...headers,
          authorization: token ? `Bearer ${token}` : '',
        },
      };
    });

    // 创建 Apollo Client
    const apolloClient = new ApolloClient({
      link: authLink.concat(httpLink),
      cache: new InMemoryCache({
        // 优化缓存策略，减少重复请求
        typePolicies: {
          Query: {
            fields: {
              // 主题设置使用缓存优先
              themeSettings: {
                merge: true,
              },
              // 文章列表使用缓存优先
              posts: {
                merge: false,
              },
            },
          },
        },
      }),
      ssrMode: process.server,
      devtools: {
        enabled: false, // 使用新的API替代connectToDevTools
      },
      defaultOptions: {
        watchQuery: {
          fetchPolicy: 'network-only', // 始终从网络获取最新数据
          errorPolicy: 'all',
        },
        query: {
          fetchPolicy: 'network-only', // 确保客户端也能获取数据
          errorPolicy: 'all',
        },
        mutate: {
          errorPolicy: 'all',
        },
      },
    });

    // 提供 Apollo Client 给 Vue Apollo Composable
    provideApolloClient(apolloClient);

    // 注入到 Nuxt 应用
    return {
      provide: {
        apollo: {
          defaultClient: apolloClient,
        },
        apolloClient, // 保持向后兼容
      },
    };
  },
});
