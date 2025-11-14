import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '~/stores/auth';
import { UserRole } from '@inkflow/shared-types';

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('应该初始化默认状态', () => {
    const store = useAuthStore();

    expect(store.user).toBeNull();
    expect(store.token).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });

  it('应该正确设置用户和 token', () => {
    const store = useAuthStore();
    const mockUser = {
      id: 'user-1',
      email: 'test@example.com',
      username: 'testuser',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const mockToken = 'mock.jwt.token';

    store.setUser(mockUser);
    store.setToken(mockToken);

    expect(store.user).toEqual(mockUser);
    expect(store.token).toBe(mockToken);
    expect(store.isAuthenticated).toBe(true);
  });

  it('应该正确执行登出操作', () => {
    const store = useAuthStore();
    const mockUser = {
      id: 'user-1',
      email: 'test@example.com',
      username: 'testuser',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    store.setUser(mockUser);
    store.setToken('mock.jwt.token');
    expect(store.isAuthenticated).toBe(true);

    store.logout();

    expect(store.user).toBeNull();
    expect(store.token).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });

  it('应该正确检查用户角色', () => {
    const store = useAuthStore();
    const mockUser = {
      id: 'user-1',
      email: 'admin@example.com',
      username: 'admin',
      role: UserRole.ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    store.setUser(mockUser);

    expect(store.hasRole('ADMIN')).toBe(true);
    expect(store.hasRole('USER')).toBe(false);
  });

  it('应该在未登录时角色检查返回 false', () => {
    const store = useAuthStore();

    expect(store.hasRole('ADMIN')).toBe(false);
    expect(store.hasRole('USER')).toBe(false);
  });
});
