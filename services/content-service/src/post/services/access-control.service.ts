import { Injectable, ForbiddenException } from '@nestjs/common';
import { AccessLevel } from '../enums/access-level.enum';
import { MonetizationIntegrationService } from '../../monetization/monetization-integration.service';

@Injectable()
export class AccessControlService {
  constructor(
    private monetizationIntegration: MonetizationIntegrationService,
  ) {}
  /**
   * 检查用户是否有权限访问指定级别的内容
   */
  canAccessContent(
    contentAccessLevel: AccessLevel,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): boolean {
    // 公开内容，所有人都可以访问
    if (contentAccessLevel === AccessLevel.PUBLIC) {
      return true;
    }

    // 付费内容需要登录
    if (!isAuthenticated) {
      return false;
    }

    // 如果没有会员等级信息，不能访问付费内容
    if (userMembershipLevel === undefined || userMembershipLevel === null) {
      return false;
    }

    // 根据内容访问级别检查权限
    switch (contentAccessLevel) {
      case AccessLevel.PAID:
        // 任何付费会员都可以访问
        return userMembershipLevel >= 1;
      
      case AccessLevel.TIER_1:
        // 青铜会员及以上
        return userMembershipLevel >= 1;
      
      case AccessLevel.TIER_2:
        // 白银会员及以上
        return userMembershipLevel >= 2;
      
      case AccessLevel.TIER_3:
        // 黄金会员
        return userMembershipLevel >= 3;
      
      default:
        return false;
    }
  }

  /**
   * 过滤内容，根据用户权限决定是否返回完整内容
   */
  filterContent(
    content: string,
    accessLevel: AccessLevel,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): string {
    // 公开内容直接返回
    if (accessLevel === AccessLevel.PUBLIC) {
      return content;
    }

    const hasAccess = this.canAccessContent(
      accessLevel,
      userMembershipLevel,
      isAuthenticated,
    );

    if (hasAccess) {
      return content;
    }

    // 如果没有权限，返回摘要或提示信息
    return this.getRestrictedContentMessage(accessLevel);
  }

  /**
   * 获取受限内容的提示信息
   */
  private getRestrictedContentMessage(accessLevel: AccessLevel): string {
    const messages: Record<AccessLevel, string> = {
      [AccessLevel.PUBLIC]: '',
      [AccessLevel.PAID]: '此内容需要付费会员才能查看。',
      [AccessLevel.TIER_1]: '此内容需要青铜会员及以上等级才能查看。',
      [AccessLevel.TIER_2]: '此内容需要白银会员及以上等级才能查看。',
      [AccessLevel.TIER_3]: '此内容需要黄金会员才能查看。',
    };

    return messages[accessLevel] || '此内容需要更高的会员等级才能查看。';
  }

  /**
   * 验证访问权限，如果没有权限则抛出异常
   */
  validateAccess(
    contentAccessLevel: AccessLevel,
    userMembershipLevel?: number,
    isAuthenticated: boolean = false,
  ): void {
    const hasAccess = this.canAccessContent(
      contentAccessLevel,
      userMembershipLevel,
      isAuthenticated,
    );

    if (!hasAccess) {
      throw new ForbiddenException(
        this.getRestrictedContentMessage(contentAccessLevel),
      );
    }
  }

  /**
   * 获取访问级别所需的最低会员等级
   */
  getRequiredMembershipLevel(accessLevel: AccessLevel): number {
    const levelMap: Record<AccessLevel, number> = {
      [AccessLevel.PUBLIC]: 0,
      [AccessLevel.PAID]: 1,
      [AccessLevel.TIER_1]: 1,
      [AccessLevel.TIER_2]: 2,
      [AccessLevel.TIER_3]: 3,
    };

    return levelMap[accessLevel] || 0;
  }

  /**
   * 通过 Monetization Service 检查用户权限（推荐使用）
   */
  async checkContentAccessViaService(
    userId: string,
    contentAccessLevel: AccessLevel,
  ): Promise<boolean> {
    const result = await this.monetizationIntegration.checkContentAccess(
      userId,
      contentAccessLevel,
    );
    return result.hasAccess;
  }

  /**
   * 通过 Monetization Service 验证访问权限
   */
  async validateAccessViaService(
    userId: string,
    contentAccessLevel: AccessLevel,
  ): Promise<void> {
    const result = await this.monetizationIntegration.checkContentAccess(
      userId,
      contentAccessLevel,
    );

    if (!result.hasAccess) {
      throw new ForbiddenException(
        result.reason || this.getRestrictedContentMessage(contentAccessLevel),
      );
    }
  }
}
