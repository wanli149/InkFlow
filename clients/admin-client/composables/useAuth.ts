import { ref, computed } from 'vue';
import { gql } from '@apollo/client/core';
import type { ApolloClient, NormalizedCacheObject } from '@apollo/client/core';
import type { User } from '@inkflow/shared-types';
import { UserRole } from '@inkflow/shared-types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

const authState = ref<AuthState>({
  user: null,
  token: null,
  isAuthenticated: false,
});

export const useAuth = () => {
  const router = useRouter();

  // 从 localStorage 或 sessionStorage 恢复认证状态
  const restoreAuth = () => {
    if (process.client) {
      // 优先从 localStorage 恢复（记住我），否则从 sessionStorage 恢复
      let token = localStorage.getItem('admin_token');
      let userStr = localStorage.getItem('admin_user');
      
      if (!token || !userStr) {
        token = sessionStorage.getItem('admin_token');
        userStr = sessionStorage.getItem('admin_user');
      }
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          authState.value = {
            user,
            token,
            isAuthenticated: true,
          };
          // Apollo 客户端的认证 token 会通过 authLink 自动处理
          // 这符合项目的 GraphQL Federation 架构设计
        } catch (error) {
          console.error('Failed to restore auth state:', error);
          clearAuth();
        }
      }
    }
  };

  // 登录
  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    const { $apollo } = useNuxtApp();
    
    const LOGIN_MUTATION = gql`
      mutation Login($input: LoginInput!) {
        login(input: $input) {
          accessToken
          refreshToken
          user {
            id
            email
            username
            role
          }
        }
      }
    `;

    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;
      
      if (!apolloClient) {
        throw new Error('Apollo 客户端未初始化');
      }
      
      const result = await apolloClient.mutate({
        mutation: LOGIN_MUTATION,
        variables: { 
          input: { 
            emailOrUsername: email, 
            password 
          } 
        }
      });
      
      if (result?.data?.login) {
        const { accessToken: token, user } = result.data.login;
        
        // 检查用户是否有管理员权限
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
          throw new Error('无管理员权限');
        }

        authState.value = {
          user,
          token,
          isAuthenticated: true,
        };

        // 根据"记住我"选项保存到不同的存储
        if (process.client) {
          const storage = rememberMe ? localStorage : sessionStorage;
          storage.setItem('admin_token', token);
          storage.setItem('admin_user', JSON.stringify(user));
          
          // 清除另一个存储中的数据
          const otherStorage = rememberMe ? sessionStorage : localStorage;
          otherStorage.removeItem('admin_token');
          otherStorage.removeItem('admin_user');
        }

        // Apollo 客户端的认证 token 会通过 authLink 自动处理
        // 这符合项目的 GraphQL Federation 架构设计

        return { success: true, user };
      }
      
      throw new Error('登录失败');
    } catch (error: any) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error.message || '登录失败，请检查邮箱和密码' 
      };
    }
  };

  // 登出
  const logout = () => {
    clearAuth();
    
    // 清除 Apollo 客户端缓存，认证信息会通过 authLink 自动处理
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;
    if (apolloClient) {
      apolloClient.resetStore();
    }
    
    router.push('/login');
  };

  // 清除认证状态
  const clearAuth = () => {
    authState.value = {
      user: null,
      token: null,
      isAuthenticated: false,
    };

    if (process.client) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      sessionStorage.removeItem('admin_token');
      sessionStorage.removeItem('admin_user');
    }
  };

  // 检查权限
  const hasRole = (role: string | string[]) => {
    if (!authState.value.user) return false;
    
    const roles = Array.isArray(role) ? role : [role];
    return roles.includes(authState.value.user.role);
  };

  // 检查是否为超级管理员（在当前系统中，ADMIN即为最高权限）
  const isSuperAdmin = computed(() => {
    return authState.value.user?.role === UserRole.ADMIN;
  });

  // 检查是否为管理员
  const isAdmin = computed(() => {
    return authState.value.user?.role === UserRole.ADMIN;
  });

  return {
    // State
    user: computed(() => authState.value.user),
    token: computed(() => authState.value.token),
    isAuthenticated: computed(() => authState.value.isAuthenticated),
    isSuperAdmin,
    isAdmin,
    
    // Methods
    login,
    logout,
    restoreAuth,
    hasRole,
  };
};
