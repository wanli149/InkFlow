import { Resolver, Query, Context } from '@nestjs/graphql';
import { DashboardStats } from './dashboard-stats.entity';
import { DashboardService } from './dashboard.service';
import { UseGuards } from '@nestjs/common';

/**
 * Dashboard Resolver
 * 
 * 提供仪表盘统计数据的 GraphQL 查询
 * 需要管理员权限
 */
@Resolver()
export class DashboardResolver {
  constructor(private dashboardService: DashboardService) {}

  @Query(() => DashboardStats, {
    description: '获取仪表盘统计数据（需要管理员权限）',
  })
  async dashboardStats(@Context() context: any): Promise<DashboardStats> {
    // 权限检查由 Gateway 的 authMiddleware 处理
    // 这里可以添加额外的角色检查
    const userRole = context.req?.headers?.['x-user-role'];
    
    if (userRole !== 'ADMIN' && userRole !== 'EDITOR') {
      throw new Error('需要管理员或编辑权限');
    }

    return this.dashboardService.getDashboardStats();
  }
}
