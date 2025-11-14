import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { ApolloLink } from '@apollo/client/core';

export default defineNuxtPlugin((nuxtApp) => {
  // 只在客户端运行
  if (process.server) return;

  // 等待 Apollo 模块初始化
  const { $apollo } = nuxtApp;
  
  if (!$apollo) {
    console.warn('Apollo client not available yet, will retry...');
    // 延迟重试
    setTimeout(() => {
      const { $apollo: retryApollo } = nuxtApp;
      if (!retryApollo) {
        console.error('Apollo client still not available after retry');
        return;
      }
      setupApolloLinks(nuxtApp, retryApollo);
    }, 100);
    return;
  }
  
  setupApolloLinks(nuxtApp, $apollo);
});

function setupApolloLinks(nuxtApp: any, $apollo: any) {
  if (typeof $apollo !== 'object' || !('defaultClient' in $apollo)) {
    console.warn('Apollo client structure invalid');
    return;
  }

  // 创建认证 link
  const authLink = setContext((_, { headers }) => {
    // 优先从 localStorage 读取，否则从 sessionStorage 读取
    const token = localStorage.getItem('admin_token') || sessionStorage.getItem('admin_token');
    
    console.log('[Apollo Auth] Token check:', token ? `Found (${token.substring(0, 20)}...)` : 'Not found');
    
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : '',
      },
    };
  });

  // 创建错误处理 link
  const errorLink = onError(({ graphQLErrors, networkError }) => {
    if (graphQLErrors) {
      graphQLErrors.forEach(({ message, locations, path }) => {
        console.error(
          `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
        );
        
        // 处理认证错误
        if (message.includes('Unauthorized') || message.includes('Authentication') || message.includes('FORBIDDEN')) {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
          sessionStorage.removeItem('admin_token');
          sessionStorage.removeItem('admin_user');
          navigateTo('/login');
        }
      });
    }

    if (networkError) {
      console.error(`[Network error]: ${networkError}`);
      
      // 处理网络认证错误
      if ('statusCode' in networkError && networkError.statusCode === 401) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        sessionStorage.removeItem('admin_token');
        sessionStorage.removeItem('admin_user');
        navigateTo('/login');
      }
    }
  });

  // 注入到 Apollo 客户端
  const apolloClient = ($apollo as any).defaultClient;
  if (apolloClient && apolloClient.link) {
    apolloClient.setLink(
      ApolloLink.from([errorLink, authLink, apolloClient.link])
    );
  }

  console.log('Apollo plugin loaded with GraphQL Federation auth and error handling');
}
