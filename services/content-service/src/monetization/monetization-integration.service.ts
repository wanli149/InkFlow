import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { AccessLevel } from '../post/enums/access-level.enum';
import { ServiceRegistry } from '@inkflow/shared-utils';

export interface AccessCheckResult {
  hasAccess: boolean;
  reason?: string;
  requiredTier?: string;
}

@Injectable()
export class MonetizationIntegrationService {
  private readonly logger = new Logger(MonetizationIntegrationService.name);
  private readonly monetizationServiceUrl: string;

  constructor() {
    this.monetizationServiceUrl = ServiceRegistry.getUrl('monetization');
  }

  /**
   * 检查用户是否有权限访问指定级别的内容
   */
  async checkContentAccess(
    userId: string,
    requiredAccessLevel: AccessLevel,
  ): Promise<AccessCheckResult> {
    try {
      // 如果是公开内容，直接允许访问
      if (requiredAccessLevel === AccessLevel.PUBLIC) {
        return { hasAccess: true };
      }

      // 调用 Monetization Service 的 GraphQL API
      const query = `
        query CheckContentAccess($userId: ID!, $requiredAccessLevel: String!) {
          checkContentAccess(userId: $userId, requiredAccessLevel: $requiredAccessLevel) {
            hasAccess
            reason
            requiredTier
          }
        }
      `;

      const response = await axios.post(
        `${this.monetizationServiceUrl}/graphql`,
        {
          query,
          variables: {
            userId,
            requiredAccessLevel,
          },
        },
        {
          timeout: 5000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.errors) {
        this.logger.error('GraphQL errors from monetization service:', response.data.errors);
        return { hasAccess: false, reason: 'Service error' };
      }

      return response.data.data.checkContentAccess;
    } catch (error) {
      this.logger.error(`Failed to check content access for user ${userId}:`, error);
      
      // 在服务不可用时，根据访问级别决定默认行为
      if (requiredAccessLevel === AccessLevel.PUBLIC) {
        return { hasAccess: true };
      }
      
      // 对于付费内容，默认拒绝访问
      return { 
        hasAccess: false, 
        reason: 'Unable to verify subscription status' 
      };
    }
  }

  /**
   * 获取用户的最高访问级别
   */
  async getUserMaxAccessLevel(userId: string): Promise<AccessLevel> {
    try {
      const query = `
        query GetUserMaxAccessLevel($userId: ID!) {
          getUserMaxAccessLevel(userId: $userId)
        }
      `;

      const response = await axios.post(
        `${this.monetizationServiceUrl}/graphql`,
        {
          query,
          variables: { userId },
        },
        {
          timeout: 5000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.errors) {
        this.logger.error('GraphQL errors from monetization service:', response.data.errors);
        return AccessLevel.PUBLIC;
      }

      const maxLevel = response.data.data.getUserMaxAccessLevel;
      return this.mapStringToAccessLevel(maxLevel);
    } catch (error) {
      this.logger.error(`Failed to get max access level for user ${userId}:`, error);
      return AccessLevel.PUBLIC;
    }
  }

  /**
   * 批量检查多个内容的访问权限
   */
  async checkBatchContentAccess(
    userId: string,
    contentAccessLevels: { id: string; accessLevel: AccessLevel }[],
  ): Promise<{ [contentId: string]: AccessCheckResult }> {
    try {
      const query = `
        query CheckBatchContentAccess($userId: ID!, $contentList: [ContentAccessInput!]!) {
          checkBatchContentAccess(userId: $userId, contentList: $contentList) {
            contentId
            hasAccess
            reason
            requiredTier
          }
        }
      `;

      const contentList = contentAccessLevels.map(item => ({
        contentId: item.id,
        requiredAccessLevel: item.accessLevel,
      }));

      const response = await axios.post(
        `${this.monetizationServiceUrl}/graphql`,
        {
          query,
          variables: {
            userId,
            contentList,
          },
        },
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.errors) {
        this.logger.error('GraphQL errors from monetization service:', response.data.errors);
        return this.getDefaultBatchResult(contentAccessLevels);
      }

      const results: { [contentId: string]: AccessCheckResult } = {};
      response.data.data.checkBatchContentAccess.forEach((item: any) => {
        results[item.contentId] = {
          hasAccess: item.hasAccess,
          reason: item.reason,
          requiredTier: item.requiredTier,
        };
      });

      return results;
    } catch (error) {
      this.logger.error(`Failed to check batch content access for user ${userId}:`, error);
      return this.getDefaultBatchResult(contentAccessLevels);
    }
  }

  /**
   * 将字符串映射为 AccessLevel 枚举
   */
  private mapStringToAccessLevel(level: string): AccessLevel {
    switch (level) {
      case 'PUBLIC':
        return AccessLevel.PUBLIC;
      case 'PAID':
        return AccessLevel.PAID;
      case 'TIER_1':
        return AccessLevel.TIER_1;
      case 'TIER_2':
        return AccessLevel.TIER_2;
      case 'TIER_3':
        return AccessLevel.TIER_3;
      default:
        return AccessLevel.PUBLIC;
    }
  }

  /**
   * 获取批量检查的默认结果（服务不可用时）
   */
  private getDefaultBatchResult(
    contentAccessLevels: { id: string; accessLevel: AccessLevel }[],
  ): { [contentId: string]: AccessCheckResult } {
    const results: { [contentId: string]: AccessCheckResult } = {};
    
    contentAccessLevels.forEach(item => {
      if (item.accessLevel === AccessLevel.PUBLIC) {
        results[item.id] = { hasAccess: true };
      } else {
        results[item.id] = { 
          hasAccess: false, 
          reason: 'Unable to verify subscription status' 
        };
      }
    });

    return results;
  }
}