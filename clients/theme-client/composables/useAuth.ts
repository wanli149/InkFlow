import { useMutation, useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuthStore } from '~/stores/auth';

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

const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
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

const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      username
      role
      points
      totalPoints
    }
  }
`;

/**
 * 认证 Composable
 */
export const useAuth = () => {
  const authStore = useAuthStore();

  /**
   * 初始化认证状态
   */
  const initAuth = () => {
    authStore.restoreToken();
  };

  /**
   * 登录
   */
  const login = async (emailOrUsername: string, password: string) => {
    const { mutate: loginMutate } = useMutation(LOGIN_MUTATION);
    
    try {
      const result = await loginMutate({
        input: { emailOrUsername, password }
      });

      if (result?.data?.login) {
        const { accessToken, refreshToken, user } = result.data.login;
        
        authStore.setToken(accessToken);
        authStore.setRefreshToken(refreshToken);
        authStore.setUser(user);
        
        return { success: true, user };
      }
      
      throw new Error('登录失败');
    } catch (error: any) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('[Auth] 登录失败:', error);
      }
      return { 
        success: false, 
        error: error.message || '登录失败，请检查邮箱和密码' 
      };
    }
  };

  /**
   * 注册
   */
  const register = async (email: string, username: string, password: string) => {
    const { mutate: registerMutate } = useMutation(REGISTER_MUTATION);
    
    try {
      const result = await registerMutate({
        input: { email, username, password }
      });

      if (result?.data?.register) {
        const { accessToken, refreshToken, user } = result.data.register;
        
        authStore.setToken(accessToken);
        authStore.setRefreshToken(refreshToken);
        authStore.setUser(user);
        
        return { success: true, user };
      }
      
      throw new Error('注册失败');
    } catch (error: any) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('[Auth] 注册失败:', error);
      }
      return { 
        success: false, 
        error: error.message || '注册失败，请重试' 
      };
    }
  };

  /**
   * 检查当前用户状态
   */
  const checkAuth = async () => {
    // 先恢复 token
    authStore.restoreToken();
    
    if (!authStore.token) {
      authStore.setInitialized(true);
      return false;
    }

    try {
      const { onResult, onError, loading } = useQuery(ME_QUERY, null, {
        fetchPolicy: 'network-only',
      });
      
      return new Promise<boolean>((resolve) => {
        onResult((result) => {
          if (result.data?.me) {
            authStore.setUser(result.data.me);
            authStore.setInitialized(true);
            resolve(true);
          } else {
            authStore.logout();
            authStore.setInitialized(true);
            resolve(false);
          }
        });
        
        onError((error) => {
          if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.error('[Auth] 认证检查失败:', error);
          }
          authStore.logout();
          authStore.setInitialized(true);
          resolve(false);
        });
      });
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('[Auth] 认证检查异常:', err);
      }
      authStore.logout();
      authStore.setInitialized(true);
      return false;
    }
  };

  /**
   * 登出
   */
  const logout = () => {
    authStore.logout();
    navigateTo('/');
  };

  /**
   * 加载订阅状态
   */
  const loadSubscriptionStatus = async () => {
    // TODO: 实现订阅状态加载逻辑
    console.log('加载订阅状态');
  };

  /**
   * 检查是否可以访问内容
   */
  const canAccessContent = (accessLevel: string): boolean => {
    // PUBLIC 内容所有人都可以访问
    if (accessLevel === 'PUBLIC') {
      return true;
    }
    
    // 其他内容需要登录
    if (!authStore.isAuthenticated) {
      return false;
    }
    
    // MEMBER 内容登录用户都可以访问
    if (accessLevel === 'MEMBER') {
      return true;
    }
    
    // VIP 内容需要订阅（这里简化处理，实际应该检查积分或订阅状态）
    if (accessLevel === 'VIP') {
      return authStore.subscription !== null;
    }
    
    return false;
  };

  return {
    initAuth,
    login,
    register,
    logout,
    checkAuth,
    loadSubscriptionStatus,
    canAccessContent,
    isAuthenticated: computed(() => authStore.isAuthenticated),
    isSubscribed: computed(() => authStore.subscription !== null),
    currentTier: computed(() => authStore.subscription?.currentTier || null),
    user: computed(() => authStore.user),
  };
};
