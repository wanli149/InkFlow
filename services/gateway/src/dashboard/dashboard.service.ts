import { Injectable, Logger } from '@nestjs/common';
import { DashboardStats } from './dashboard-stats.entity';
import { RedisService } from '../redis/redis.service';
import { GraphQLClient, gql } from 'graphql-request';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);
  private readonly CACHE_KEY = 'dashboard:stats';
  private readonly CACHE_TTL = 300; // 5分钟缓存

  private authServiceClient: GraphQLClient;
  private contentServiceClient: GraphQLClient;

  constructor(private redis: RedisService) {
    // 初始化 GraphQL 客户端
    this.authServiceClient = new GraphQLClient(
      process.env['AUTH_SERVICE_URL'] || 'http://localhost:4001/graphql',
    );
    this.contentServiceClient = new GraphQLClient(
      process.env['CONTENT_SERVICE_URL'] || 'http://localhost:4002/graphql',
    );
  }

  async getDashboardStats(): Promise<DashboardStats> {
    // 尝试从缓存获取
    const cached = await this.redis.get(this.CACHE_KEY);
    if (cached) {
      this.logger.debug('从缓存获取仪表盘统计数据');
      return JSON.parse(cached);
    }

    // 并行查询各个服务的统计数据
    const [userStats, postStats] = await Promise.all([
      this.getUserStats(),
      this.getPostStats(),
    ]);

    // 今日访问量（这里使用总浏览量的简化版本，实际应该从访问日志或分析服务获取）
    // TODO: 实现真实的今日访问量统计
    const todayVisits = Math.floor(postStats.totalViews * 0.1); // 临时估算

    const stats: DashboardStats = {
      totalUsers: userStats.totalUsers,
      totalPosts: postStats.totalPosts,
      paidMembers: userStats.paidMembers,
      todayVisits,
      publishedPosts: postStats.publishedPosts,
      draftPosts: postStats.draftPosts,
      newUsersThisMonth: userStats.newUsersThisMonth,
      newPostsThisMonth: postStats.newPostsThisMonth,
      totalViews: postStats.totalViews,
      activeSubscriptions: userStats.activeSubscriptions,
    };

    // 写入缓存
    await this.redis.set(this.CACHE_KEY, JSON.stringify(stats), this.CACHE_TTL);

    this.logger.log('仪表盘统计数据已更新');
    return stats;
  }

  private async getUserStats() {
    const query = gql`
      query GetUserStats {
        userStats {
          totalUsers
          paidMembers
          newUsersThisMonth
          activeSubscriptions
        }
      }
    `;

    try {
      const data = await this.authServiceClient.request<{
        userStats: {
          totalUsers: number;
          paidMembers: number;
          newUsersThisMonth: number;
          activeSubscriptions: number;
        };
      }>(query);

      return data.userStats;
    } catch (error) {
      this.logger.error('获取用户统计数据失败', error);
      // 返回默认值
      return {
        totalUsers: 0,
        paidMembers: 0,
        newUsersThisMonth: 0,
        activeSubscriptions: 0,
      };
    }
  }

  private async getPostStats() {
    const query = gql`
      query GetPostStats {
        postStats {
          totalPosts
          publishedPosts
          draftPosts
          newPostsThisMonth
          totalViews
        }
      }
    `;

    try {
      const data = await this.contentServiceClient.request<{
        postStats: {
          totalPosts: number;
          publishedPosts: number;
          draftPosts: number;
          newPostsThisMonth: number;
          totalViews: number;
        };
      }>(query);

      return data.postStats;
    } catch (error) {
      this.logger.error('获取文章统计数据失败', error);
      // 返回默认值
      return {
        totalPosts: 0,
        publishedPosts: 0,
        draftPosts: 0,
        newPostsThisMonth: 0,
        totalViews: 0,
      };
    }
  }

  /**
   * 清除统计数据缓存
   */
  async clearCache(): Promise<void> {
    await this.redis.del(this.CACHE_KEY);
    this.logger.debug('仪表盘统计缓存已清除');
  }
}
