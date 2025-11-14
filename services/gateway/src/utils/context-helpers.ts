import { GraphQLContext, UserRole } from '@inkflow/shared-types';

/**
 * 检查用户是否已认证
 */
export function isAuthenticated(context: GraphQLContext): boolean {
  return context.isAuthenticated && !!context.user;
}

/**
 * 要求用户已认证，否则抛出错误
 */
export function requireAuthentication(context: GraphQLContext): void {
  if (!isAuthenticated(context)) {
    throw new Error('需要登录才能访问此资源');
  }
}

/**
 * 检查用户是否有特定权限
 */
export function hasPermission(
  context: GraphQLContext,
  permission: string
): boolean {
  return context.permissions.includes(permission);
}

/**
 * 要求用户有特定权限，否则抛出错误
 */
export function requirePermission(
  context: GraphQLContext,
  permission: string
): void {
  requireAuthentication(context);
  
  if (!hasPermission(context, permission)) {
    throw new Error(`您没有权限执行此操作：${permission}`);
  }
}

/**
 * 检查用户是否有特定角色
 */
export function hasRole(context: GraphQLContext, role: UserRole): boolean {
  if (!context.user) {
    return false;
  }
  
  const roleHierarchy: Record<UserRole, number> = {
    [UserRole.GUEST]: 0,
    [UserRole.USER]: 1,
    [UserRole.AUTHOR]: 2,
    [UserRole.EDITOR]: 3,
    [UserRole.ADMIN]: 4,
  };
  
  const userLevel = roleHierarchy[context.user.role] || 0;
  const requiredLevel = roleHierarchy[role] || 0;
  
  return userLevel >= requiredLevel;
}

/**
 * 要求用户有特定角色，否则抛出错误
 */
export function requireRole(context: GraphQLContext, role: UserRole): void {
  requireAuthentication(context);
  
  if (!hasRole(context, role)) {
    throw new Error(`需要 ${role} 角色才能执行此操作`);
  }
}

/**
 * 检查用户是否是资源的所有者
 */
export function isOwner(context: GraphQLContext, resourceOwnerId: string): boolean {
  if (!context.user) {
    return false;
  }
  return context.user.id === resourceOwnerId;
}

/**
 * 要求用户是资源的所有者或管理员
 */
export function requireOwnerOrAdmin(
  context: GraphQLContext,
  resourceOwnerId: string
): void {
  requireAuthentication(context);
  
  const isAdmin = hasRole(context, UserRole.ADMIN);
  const isResourceOwner = isOwner(context, resourceOwnerId);
  
  if (!isAdmin && !isResourceOwner) {
    throw new Error('您只能操作自己的资源');
  }
}

/**
 * 检查用户是否有会员权限
 */
export function hasMembershipTier(
  context: GraphQLContext,
  requiredTier: string
): boolean {
  if (!context.user || !context.user.membershipTier) {
    return false;
  }
  
  // 这里可以实现更复杂的会员等级比较逻辑
  return context.user.membershipTier === requiredTier;
}

/**
 * 获取当前用户 ID
 */
export function getCurrentUserId(context: GraphQLContext): string {
  requireAuthentication(context);
  return context.user!.id;
}

/**
 * 获取当前用户信息
 */
export function getCurrentUser(context: GraphQLContext) {
  requireAuthentication(context);
  return context.user!;
}