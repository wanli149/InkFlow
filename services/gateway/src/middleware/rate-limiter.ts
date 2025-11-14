import { RateLimiterMemory } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

export function createRateLimiter() {
  const rateLimiter = new RateLimiterMemory({
    points: config.rateLimit.maxRequests,
    duration: config.rateLimit.windowMs / 1000, // 转换为秒
  });

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // 使用 IP 地址作为限流键
      const key = req.ip || req.socket.remoteAddress || 'unknown';
      
      await rateLimiter.consume(key);
      next();
    } catch (error) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '请求过于频繁，请稍后再试',
        retryAfter: Math.round((error as any).msBeforeNext / 1000) || 60,
      });
    }
  };
}