/**
 * 认证存储工具
 * 提供统一的 token 和用户信息存储接口
 */

export interface AuthStorageOptions {
  tokenKey?: string;
  refreshTokenKey?: string;
  userKey?: string;
  useLocalStorage?: boolean;
}

export class AuthStorage {
  private tokenKey: string;
  private refreshTokenKey: string;
  private userKey: string;
  private useLocalStorage: boolean;

  constructor(options: AuthStorageOptions = {}) {
    this.tokenKey = options.tokenKey || 'auth_token';
    this.refreshTokenKey = options.refreshTokenKey || 'refresh_token';
    this.userKey = options.userKey || 'auth_user';
    this.useLocalStorage = options.useLocalStorage ?? true;
  }

  private get storage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return this.useLocalStorage ? localStorage : sessionStorage;
  }

  /**
   * 保存 token
   */
  setToken(token: string): void {
    this.storage?.setItem(this.tokenKey, token);
  }

  /**
   * 获取 token
   */
  getToken(): string | null {
    return this.storage?.getItem(this.tokenKey) || null;
  }

  /**
   * 保存 refresh token
   */
  setRefreshToken(token: string): void {
    this.storage?.setItem(this.refreshTokenKey, token);
  }

  /**
   * 获取 refresh token
   */
  getRefreshToken(): string | null {
    return this.storage?.getItem(this.refreshTokenKey) || null;
  }

  /**
   * 保存用户信息
   */
  setUser(user: any): void {
    this.storage?.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * 获取用户信息
   */
  getUser<T = any>(): T | null {
    const userStr = this.storage?.getItem(this.userKey);
    if (!userStr) {
      return null;
    }
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  /**
   * 清除所有认证信息
   */
  clear(): void {
    this.storage?.removeItem(this.tokenKey);
    this.storage?.removeItem(this.refreshTokenKey);
    this.storage?.removeItem(this.userKey);
  }

  /**
   * 检查是否有 token
   */
  hasToken(): boolean {
    return !!this.getToken();
  }
}

/**
 * 创建认证存储实例
 */
export function createAuthStorage(options?: AuthStorageOptions): AuthStorage {
  return new AuthStorage(options);
}
