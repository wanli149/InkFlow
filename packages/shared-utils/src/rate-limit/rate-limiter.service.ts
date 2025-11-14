import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

export interface RateLimitConfig {
  windowMs: number; // 时间窗口（毫秒）
  maxRequests: number; // 最大请求数
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * 基于 Redis 的请求频率限制服务
 */
@Injectable()
export class RateLimiterService {
  private redis: Redis;

  constructor(redisUrl?: string) {
    this.redis = new Redis(redisUrl || process.env['REDIS_URL'] || 'redis://localhost:6379');
  }

  /**
   * 检查并记录请求
   * @param key 限流键（通常是 userId 或 IP）
   * @param config 限流配置
   */
  async checkLimit(
    key: string,
    config: RateLimitConfig,
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const redisKey = `rate_limit:${key}`;

    try {
      // 使用 Redis 的 ZSET 存储请求时间戳
      const multi = this.redis.multi();

      // 移除过期的请求记录
      multi.zremrangebyscore(redisKey, 0, windowStart);

      // 获取当前窗口内的请求数
      multi.zcard(redisKey);

      // 添加当前请求
      multi.zadd(redisKey, now, `${now}`);

      // 设置过期时间
      multi.expire(redisKey, Math.ceil(config.windowMs / 1000));

      const results = await multi.exec();

      if (!results) {
        throw new Error('Redis transaction failed');
      }

      // 获取当前请求数（在添加新请求之前）
      const currentCount = results[1] && results[1][1] ? (results[1][1] as number) : 0;

      const allowed = currentCount < config.maxRequests;
      const remaining = Math.max(0, config.maxRequests - currentCount - 1);
      const resetAt = new Date(now + config.windowMs);

      return {
        allowed,
        remaining,
        resetAt,
      };
    } catch (error) {
      console.error('Rate limit check failed:', error);
      // 如果 Redis 失败，默认允许请求
      return {
        allowed: true,
        remaining: config.maxRequests,
        resetAt: new Date(now + config.windowMs),
      };
    }
  }

  /**
   * 重置限流计数
   */
  async resetLimit(key: string): Promise<void> {
    const redisKey = `rate_limit:${key}`;
    await this.redis.del(redisKey);
  }

  /**
   * 获取当前限流状态
   */
  async getStatus(
    key: string,
    config: RateLimitConfig,
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const redisKey = `rate_limit:${key}`;

    try {
      const count = await this.redis.zcount(redisKey, windowStart, now);
      const allowed = count < config.maxRequests;
      const remaining = Math.max(0, config.maxRequests - count);
      const resetAt = new Date(now + config.windowMs);

      return {
        allowed,
        remaining,
        resetAt,
      };
    } catch (error) {
      console.error('Get rate limit status failed:', error);
      return {
        allowed: true,
        remaining: config.maxRequests,
        resetAt: new Date(now + config.windowMs),
      };
    }
  }

  async disconnect(): Promise<void> {
    await this.redis.quit();
  }
}
