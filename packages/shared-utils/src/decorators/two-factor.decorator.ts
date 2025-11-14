import { SetMetadata } from '@nestjs/common';

export const TWO_FACTOR_KEY = 'two_factor_required';

/**
 * 二次验证装饰器
 * 标记需要二次验证的敏感操作
 * 
 * @example
 * @RequireTwoFactor()
 * @Mutation(() => Boolean)
 * async deleteAccount() { ... }
 */
export const RequireTwoFactor = () => SetMetadata(TWO_FACTOR_KEY, true);
