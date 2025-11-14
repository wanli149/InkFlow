import { defineStore } from 'pinia';
import type { User } from '@inkflow/shared-types';

export interface SubscriptionStatus {
  userId: string;
  currentTier: {
    id: string;
    name: string;
    level: number;
    price: number;
    features: string[];
  } | null;
  expiresAt: string | null;
  isActive: boolean;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    token: null as string | null,
    refreshToken: null as string | null,
    subscription: null as SubscriptionStatus | null,
    loading: false,
    initialized: false, // 标记认证状态是否已初始化
  }),

  getters: {
    isAuthenticated: (state) => state.user !== null && state.token !== null,
    isSubscribed: (state) => state.subscription?.isActive || false,
    currentTier: (state) => state.subscription?.currentTier || null,
    userRole: (state) => state.user?.role || 'guest',
  },

  actions: {
    setUser(user: User) {
      this.user = user;
    },

    setToken(token: string) {
      this.token = token;
      // 存储到 localStorage
      if (import.meta.client) {
        localStorage.setItem('auth_token', token);
      }
    },

    setRefreshToken(refreshToken: string) {
      this.refreshToken = refreshToken;
      // 存储到 localStorage
      if (import.meta.client) {
        localStorage.setItem('refresh_token', refreshToken);
      }
    },

    setSubscription(subscription: SubscriptionStatus) {
      this.subscription = subscription;
    },

    setLoading(loading: boolean) {
      this.loading = loading;
    },

    setInitialized(initialized: boolean) {
      this.initialized = initialized;
    },

    logout() {
      this.user = null;
      this.token = null;
      this.refreshToken = null;
      this.subscription = null;
      this.initialized = false;
      if (import.meta.client) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
      }
    },

    // 从 localStorage 恢复 token
    restoreToken() {
      if (import.meta.client) {
        const token = localStorage.getItem('auth_token');
        const refreshToken = localStorage.getItem('refresh_token');
        if (token) {
          this.token = token;
        }
        if (refreshToken) {
          this.refreshToken = refreshToken;
        }
      }
    },

    // 检查用户是否有指定角色
    hasRole(role: string): boolean {
      return this.user?.role === role;
    },

    // 更新用户信息
    updateUser(userData: Partial<User>) {
      if (this.user) {
        this.user = { ...this.user, ...userData };
      }
    },
  },
});
