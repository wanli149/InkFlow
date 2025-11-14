import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { RateLimiterService, RateLimitConfig } from '../rate-limit/rate-limiter.service';

export const RATE_LIMIT_KEY = 'rate_limit';

/**
 * 请求频率限制 Guard
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private rateLimiter: RateLimiterService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const config = this.reflector.getAllAndOverride<RateLimitConfig>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!config) {
      return true;
    }

    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    // 使用用户 ID 或 IP 地址作为限流键
    const key = req.user?.id || req.ip || 'anonymous';

    const result = await this.rateLimiter.checkLimit(key, config);

    if (!result.allowed) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: '请求过于频繁，请稍后再试',
          resetAt: result.resetAt,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 将限流信息添加到响应头
    req.rateLimitInfo = {
      remaining: result.remaining,
      resetAt: result.resetAt,
    };

    return true;
  }
}
