import { SetMetadata } from '@nestjs/common';
import { RateLimitConfig } from '../rate-limit/rate-limiter.service';

export const RATE_LIMIT_KEY = 'rate_limit';

/**
 * 请求频率限制装饰器
 * 
 * @example
 * @RateLimit({ windowMs: 60000, maxRequests: 10 }) // 每分钟最多 10 次请求
 * @Mutation(() => Post)
 * async createPost() { ... }
 */
export const RateLimit = (config: RateLimitConfig) =>
  SetMetadata(RATE_LIMIT_KEY, config);
