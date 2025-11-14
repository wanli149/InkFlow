import { Request, Response, NextFunction } from 'express';
import { RateLimiterService } from '@inkflow/shared-utils';
import { UserRole } from '@inkflow/shared-types';

const rateLimiter = new RateLimiterService();

/**
 * 基于用户角色的限流配置
 * 不同角色有不同的请求限制
 */
interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

/**
 * 获取基于角色的限流配置
 */
function getRateLimitConfigByRole(role?: UserRole, isDevelopment: boolean = false): RateLimitConfig {
  // 开发环境使用更宽松的限制
  const multiplier = isDevelopment ? 5 : 1;

  const configs: Record<string, RateLimitConfig> = {
    // 管理员：每分钟 500 次（开发环境 2500 次）
    [UserRole.ADMIN]: {
      windowMs: 60000,
      maxRequests: 500 * multiplier,
    },
    // 编辑：每分钟 300 次（开发环境 1500 次）
    [UserRole.EDITOR]: {
      windowMs: 60000,
      maxRequests: 300 * multiplier,
    },
    // 作者：每分钟 200 次（开发环境 1000 次）
    [UserRole.AUTHOR]: {
      windowMs: 60000,
      maxRequests: 200 * multiplier,
    },
    // 普通用户：每分钟 100 次（开发环境 500 次）
    [UserRole.USER]: {
      windowMs: 60000,
      maxRequests: 100 * multiplier,
    },
    // 访客：每分钟 20 次（开发环境 100 次）
    [UserRole.GUEST]: {
      windowMs: 60000,
      maxRequests: 20 * multiplier,
    },
    // 匿名用户：每分钟 20 次（开发环境 100 次）
    anonymous: {
      windowMs: 60000,
      maxRequests: 20 * multiplier,
    },
  };

  return (configs[role || 'anonymous'] || configs['anonymous'])!;
}

/**
 * 全局请求频率限制中间件
 * 针对不同的用户角色应用不同的限流策略
 */
export async function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 开发环境使用更宽松的限制
    const isDevelopment = process.env['NODE_ENV'] !== 'production';
    
    // 根据用户角色确定限流配置
    const userRole = req.user?.role;
    const config = getRateLimitConfigByRole(userRole, isDevelopment);

    // 使用用户 ID 或 IP 作为限流键
    const key = req.user?.id || req.ip || 'anonymous';
    const result = await rateLimiter.checkLimit(key, config);

    // 添加限流信息到响应头
    res.setHeader('X-RateLimit-Limit', config.maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
    res.setHeader('X-RateLimit-Reset', result.resetAt.toISOString());
    res.setHeader('X-RateLimit-Role', userRole || 'anonymous');

    if (!result.allowed) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
        limit: config.maxRequests,
        role: userRole || 'anonymous',
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Rate limit middleware error:', error);
    // 如果限流检查失败，允许请求继续
    next();
  }
}

/**
 * 敏感操作的严格限流中间件
 * 用于登录、注册、密码重置等敏感操作
 */
export async function strictRateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const config = { windowMs: 300000, maxRequests: 5 }; // 5 分钟内最多 5 次
    const key = req.user?.id || req.ip || 'anonymous';
    const result = await rateLimiter.checkLimit(`strict:${key}`, config);

    res.setHeader('X-RateLimit-Limit', config.maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
    res.setHeader('X-RateLimit-Reset', result.resetAt.toISOString());

    if (!result.allowed) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '敏感操作请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Strict rate limit middleware error:', error);
    next();
  }
}

/**
 * 写操作限流中间件
 * 用于创建、更新、删除等写操作
 */
export async function writeOperationRateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isDevelopment = process.env['NODE_ENV'] !== 'production';
    const userRole = req.user?.role;
    
    // 写操作限制更严格
    const configs: Record<string, RateLimitConfig> = {
      [UserRole.ADMIN]: { windowMs: 60000, maxRequests: isDevelopment ? 500 : 100 },
      [UserRole.EDITOR]: { windowMs: 60000, maxRequests: isDevelopment ? 300 : 60 },
      [UserRole.AUTHOR]: { windowMs: 60000, maxRequests: isDevelopment ? 200 : 40 },
      [UserRole.USER]: { windowMs: 60000, maxRequests: isDevelopment ? 100 : 20 },
      anonymous: { windowMs: 60000, maxRequests: isDevelopment ? 50 : 10 },
    };

    const config = (configs[userRole || 'anonymous'] || configs['anonymous'])!;
    const key = `write:${req.user?.id || req.ip || 'anonymous'}`;
    const result = await rateLimiter.checkLimit(key, config);

    res.setHeader('X-RateLimit-Limit', config.maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
    res.setHeader('X-RateLimit-Reset', result.resetAt.toISOString());

    if (!result.allowed) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '写操作过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Write operation rate limit middleware error:', error);
    next();
  }
}

/**
 * 文件上传限流中间件
 * 用于媒体文件上传操作
 */
export async function uploadRateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isDevelopment = process.env['NODE_ENV'] !== 'production';
    const userRole = req.user?.role;
    
    // 上传操作限制
    const configs: Record<string, RateLimitConfig> = {
      [UserRole.ADMIN]: { windowMs: 3600000, maxRequests: isDevelopment ? 1000 : 200 }, // 每小时
      [UserRole.EDITOR]: { windowMs: 3600000, maxRequests: isDevelopment ? 500 : 100 },
      [UserRole.AUTHOR]: { windowMs: 3600000, maxRequests: isDevelopment ? 300 : 60 },
      [UserRole.USER]: { windowMs: 3600000, maxRequests: isDevelopment ? 100 : 20 },
      anonymous: { windowMs: 3600000, maxRequests: isDevelopment ? 50 : 10 },
    };

    const config = (configs[userRole || 'anonymous'] || configs['anonymous'])!;
    const key = `upload:${req.user?.id || req.ip || 'anonymous'}`;
    const result = await rateLimiter.checkLimit(key, config);

    res.setHeader('X-RateLimit-Limit', config.maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
    res.setHeader('X-RateLimit-Reset', result.resetAt.toISOString());

    if (!result.allowed) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '上传操作过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Upload rate limit middleware error:', error);
    next();
  }
}
