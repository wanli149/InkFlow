import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';

export const TWO_FACTOR_KEY = 'two_factor_required';

/**
 * 二次验证 Guard
 * 用于需要额外安全验证的敏感操作
 */
@Injectable()
export class TwoFactorGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiresTwoFactor = this.reflector.getAllAndOverride<boolean>(
      TWO_FACTOR_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiresTwoFactor) {
      return true;
    }

    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    // 检查请求中是否包含二次验证标记
    const twoFactorVerified = req.headers['x-two-factor-verified'];

    if (!twoFactorVerified || twoFactorVerified !== 'true') {
      throw new UnauthorizedException(
        '此操作需要二次验证，请先完成验证',
      );
    }

    return true;
  }
}
