import { AuthUtils } from '@inkflow/shared-utils';
import { User, UserRole } from '@inkflow/shared-types';
import { config } from '../config';

/**
 * 测试辅助函数
 * 仅用于开发和测试环境
 */

/**
 * 生成测试用户
 */
export function createTestUser(overrides?: Partial<User>): User {
  return {
    id: 'test-user-id',
    email: 'test@example.com',
    username: 'testuser',
    role: UserRole.USER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * 生成测试 JWT Token
 */
export function generateTestToken(user?: Partial<User>): string {
  const testUser = createTestUser(user);
  return AuthUtils.generateAccessToken(testUser, config.jwt.accessSecret, '1h');
}

/**
 * 生成管理员测试 Token
 */
export function generateAdminToken(): string {
  return generateTestToken({
    id: 'admin-user-id',
    email: 'admin@example.com',
    username: 'admin',
    role: UserRole.ADMIN,
  });
}

/**
 * 生成编辑测试 Token
 */
export function generateEditorToken(): string {
  return generateTestToken({
    id: 'editor-user-id',
    email: 'editor@example.com',
    username: 'editor',
    role: UserRole.EDITOR,
  });
}

/**
 * 生成作者测试 Token
 */
export function generateAuthorToken(): string {
  return generateTestToken({
    id: 'author-user-id',
    email: 'author@example.com',
    username: 'author',
    role: UserRole.AUTHOR,
  });
}

/**
 * 打印测试 Token（用于手动测试）
 */
export function printTestTokens(): void {
  if (process.env['NODE_ENV'] === 'production') {
    console.warn('⚠️  Test tokens should not be generated in production!');
    return;
  }

  console.log('\n=== Test JWT Tokens ===\n');
  
  console.log('Admin Token:');
  console.log(generateAdminToken());
  console.log('\n');
  
  console.log('Editor Token:');
  console.log(generateEditorToken());
  console.log('\n');
  
  console.log('Author Token:');
  console.log(generateAuthorToken());
  console.log('\n');
  
  console.log('User Token:');
  console.log(generateTestToken());
  console.log('\n');
  
  console.log('======================\n');
}