import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const ROLES_KEY = 'roles';

/**
 * 权限装饰器 - 要求用户具有指定权限
 * @param permissions 权限列表
 */
export const RequirePermissions = (...permissions: string[]) => 
  SetMetadata(PERMISSIONS_KEY, permissions);

/**
 * 角色装饰器 - 要求用户具有指定角色
 * @param roles 角色列表
 */
export const RequireRoles = (...roles: string[]) => 
  SetMetadata(ROLES_KEY, roles);
