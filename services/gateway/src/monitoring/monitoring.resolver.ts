import { Resolver, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';

@Resolver()
export class MonitoringResolver {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Query(() => String, { description: '获取系统监控摘要' })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles('ADMIN')
  async monitoringSummary(): Promise<string> {
    const summary = await this.monitoringService.getServicesSummary();
    return JSON.stringify(summary, null, 2);
  }

  @Query(() => String, { description: '获取系统指标历史' })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles('ADMIN')
  async metricsHistory(): Promise<string> {
    const history = this.monitoringService.getMetricsHistory(100);
    return JSON.stringify(history, null, 2);
  }
}
