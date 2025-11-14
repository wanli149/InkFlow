import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { PERMISSIONS_KEY, ROLES_KEY } from '../decorators/permissions.decorator';

/**
 * 角色和权限守卫
 * 用于保护需要特定角色或权限的路由
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // 如果没有设置权限或角色要求，允许访问
    if (!requiredPermissions && !requiredRoles) {
      return true;
    }

    // 获取用户信息
    const ctx = GqlExecutionContext.create(context);
    const { user } = ctx.getContext();

    if (!user) {
      throw new ForbiddenException('需要登录才能访问此资源');
    }

    // 检查角色
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = requiredRoles.includes(user.role);
      if (!hasRole) {
        throw new ForbiddenException('您没有权限访问此资源');
      }
    }

    // 检查权限
    if (requiredPermissions && requiredPermissions.length > 0) {
      const hasAllPermissions = requiredPermissions.every(permission =>
        user.permissions?.includes(permission),
      );
      if (!hasAllPermissions) {
        throw new ForbiddenException('您没有足够的权限执行此操作');
      }
    }

    return true;
  }
}
