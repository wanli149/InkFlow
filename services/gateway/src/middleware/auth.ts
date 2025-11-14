import { Request, Response, NextFunction } from 'express';
import { AuthUtils } from '@inkflow/shared-utils';
import { UserRole } from '@inkflow/shared-types';
import { config } from '../config';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
        membershipTier?: string;
      };
      permissions?: string[];
    }
  }
}

/**
 * JWT 认证中间件
 * 从请求头中提取 JWT Token 并验证
 * 如果 Token 有效，将用户信息注入到 req.user
 * 如果 Token 无效或不存在，允许请求继续（公共内容访问）
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  try {
    // 从 Authorization 头获取 Token
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      // 没有 Token，允许访问公共内容
      delete req.user;
      req.permissions = [];
      return next();
    }

    // 验证 Token 格式：Bearer <token>
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
      delete req.user;
      req.permissions = [];
      return next();
    }

    const token = parts[1];

    // 验证 JWT Token
    const payload = AuthUtils.verifyToken(token, config.jwt.accessSecret);

    // 将用户信息注入到请求对象
    // JWT 使用 'sub' 字段存储 userId
    const userId = (payload as any).sub || (payload as any).userId;
    const userInfo: Express.Request['user'] = {
      id: userId,
      email: payload.email,
      role: payload.role,
    };

    // 只有当 membershipTier 存在时才添加
    if (payload.membershipTier) {
      userInfo.membershipTier = payload.membershipTier;
    }

    req.user = userInfo;

    // 根据用户角色设置权限
    req.permissions = getPermissionsByRole(payload.role);

    console.log('[Gateway Auth] User authenticated:', {
      id: userInfo.id,
      email: userInfo.email,
      role: userInfo.role,
    });

    next();
  } catch (error) {
    // Token 验证失败，但仍允许访问公共内容
    console.warn('JWT verification failed:', (error as Error).message);
    delete req.user;
    req.permissions = [];
    next();
  }
}

/**
 * 根据用户角色获取权限列表
 */
function getPermissionsByRole(role: UserRole): string[] {
  const permissions: Record<UserRole, string[]> = {
    [UserRole.ADMIN]: [
      'user:read',
      'user:write',
      'user:delete',
      'post:read',
      'post:write',
      'post:delete',
      'post:publish',
      'category:write',
      'tag:write',
      'media:upload',
      'media:delete',
      'theme:write',
      'ad:write',
      'system:write',
      'order:read',
      'subscription:manage',
    ],
    [UserRole.EDITOR]: [
      'user:read',
      'post:read',
      'post:write',
      'post:delete',
      'post:publish',
      'category:write',
      'tag:write',
      'media:upload',
      'media:delete',
    ],
    [UserRole.AUTHOR]: [
      'user:read',
      'post:read',
      'post:write',
      'post:publish',
      'media:upload',
    ],
    [UserRole.USER]: [
      'user:read',
      'post:read',
    ],
    [UserRole.GUEST]: [
      'post:read',
    ],
  };

  return permissions[role] || permissions[UserRole.GUEST];
}

/**
 * 权限检查辅助函数
 * 可在 GraphQL Resolvers 中使用
 */
export function hasPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  return userPermissions.includes(requiredPermission);
}

/**
 * 要求认证的中间件
 * 如果用户未认证，返回 401 错误
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({
      error: 'Unauthorized',
      message: '需要登录才能访问此资源',
    });
    return;
  }
  next();
}

/**
 * 要求特定权限的中间件工厂函数
 */
export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: '需要登录才能访问此资源',
      });
      return;
    }

    if (!hasPermission(req.permissions || [], permission)) {
      res.status(403).json({
        error: 'Forbidden',
        message: '您没有权限执行此操作',
      });
      return;
    }

    next();
  };
}

/**
 * 要求特定角色的中间件工厂函数
 */
export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: '需要登录才能访问此资源',
      });
      return;
    }

    if (req.user.role !== role && req.user.role !== 'ADMIN') {
      res.status(403).json({
        error: 'Forbidden',
        message: '您没有权限访问此资源',
      });
      return;
    }

    next();
  };
}