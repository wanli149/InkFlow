import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  error?: string;
  timestamp: Date;
}

export interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  timestamp: Date;
}

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);
  private readonly services: Map<string, string> = new Map();
  private readonly metrics: SystemMetrics[] = [];
  private readonly maxMetricsHistory = 1000;

  constructor(private readonly httpService: HttpService) {
    // 配置需要监控的服务
    this.services.set('auth-service', process.env['AUTH_SERVICE_URL'] || 'http://localhost:4001');
    this.services.set('content-service', process.env['CONTENT_SERVICE_URL'] || 'http://localhost:4002');
    this.services.set('config-service', process.env['CONFIG_SERVICE_URL'] || 'http://localhost:4003');
    this.services.set('media-service', process.env['MEDIA_SERVICE_URL'] || 'http://localhost:4004');
    this.services.set('monetization-service', process.env['MONETIZATION_SERVICE_URL'] || 'http://localhost:4005');
  }

  /**
   * 定时健康检查（每 5 分钟）
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async scheduledHealthCheck(): Promise<void> {
    this.logger.log('🏥 执行定时健康检查...');
    const results = await this.checkAllServices();
    
    const unhealthyServices = results.filter(r => r.status === 'unhealthy');
    
    if (unhealthyServices.length > 0) {
      this.logger.error(`⚠️ 发现 ${unhealthyServices.length} 个服务异常:`);
      unhealthyServices.forEach(service => {
        this.logger.error(`  - ${service.service}: ${service.error}`);
      });
      
      // 发送告警
      await this.sendAlert('服务健康检查异常', unhealthyServices);
    } else {
      this.logger.log('✅ 所有服务运行正常');
    }
  }

  /**
   * 定时收集系统指标（每分钟）
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async collectSystemMetrics(): Promise<void> {
    const metrics = await this.getSystemMetrics();
    
    this.metrics.push(metrics);
    
    // 保持历史记录在限制范围内
    if (this.metrics.length > this.maxMetricsHistory) {
      this.metrics.shift();
    }

    // 检查是否需要告警
    if (metrics.cpu > 80) {
      this.logger.warn(`⚠️ CPU 使用率过高: ${metrics.cpu}%`);
      await this.sendAlert('CPU 使用率告警', { cpu: metrics.cpu });
    }

    if (metrics.memory > 80) {
      this.logger.warn(`⚠️ 内存使用率过高: ${metrics.memory}%`);
      await this.sendAlert('内存使用率告警', { memory: metrics.memory });
    }

    if (metrics.disk > 90) {
      this.logger.warn(`⚠️ 磁盘使用率过高: ${metrics.disk}%`);
      await this.sendAlert('磁盘使用率告警', { disk: metrics.disk });
    }
  }

  /**
   * 检查所有服务健康状态
   */
  async checkAllServices(): Promise<HealthCheckResult[]> {
    const results: HealthCheckResult[] = [];

    for (const [serviceName, serviceUrl] of this.services.entries()) {
      const result = await this.checkService(serviceName, serviceUrl);
      results.push(result);
    }

    return results;
  }

  /**
   * 检查单个服务健康状态
   */
  async checkService(serviceName: string, serviceUrl: string): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // 尝试访问 GraphQL endpoint
      await firstValueFrom(
        this.httpService.post(
          `${serviceUrl}/graphql`,
          { query: '{ __typename }' },
          { timeout: 5000 },
        ),
      );

      const responseTime = Date.now() - startTime;

      return {
        service: serviceName,
        status: 'healthy',
        responseTime,
        timestamp: new Date(),
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      return {
        service: serviceName,
        status: 'unhealthy',
        responseTime,
        error: error.message,
        timestamp: new Date(),
      };
    }
  }

  /**
   * 获取系统指标
   */
  async getSystemMetrics(): Promise<SystemMetrics> {
    // 使用 Node.js 内置模块获取系统信息
    const os = require('os');

    // CPU 使用率（简化计算）
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach((cpu: any) => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });

    const cpu = 100 - Math.floor((totalIdle / totalTick) * 100);

    // 内存使用率
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const memory = Math.floor(((totalMem - freeMem) / totalMem) * 100);

    // 磁盘使用率（需要额外的库，这里使用模拟值）
    const disk = 45; // TODO: 实现真实的磁盘使用率检测

    return {
      cpu,
      memory,
      disk,
      timestamp: new Date(),
    };
  }

  /**
   * 获取历史指标
   */
  getMetricsHistory(limit: number = 100): SystemMetrics[] {
    return this.metrics.slice(-limit);
  }

  /**
   * 发送告警
   */
  private async sendAlert(title: string, data: any): Promise<void> {
    this.logger.warn(`🚨 告警: ${title}`);
    this.logger.warn(JSON.stringify(data, null, 2));

    // TODO: 实现实际的告警发送逻辑
    // 可以通过以下方式发送告警：
    // 1. 邮件通知
    // 2. 短信通知
    // 3. Webhook（钉钉、企业微信、Slack 等）
    // 4. 推送到监控平台（Prometheus、Grafana 等）

    // 示例：发送到 Webhook
    // await this.sendWebhookAlert(title, data);
  }

  /**
   * 发送 Webhook 告警（示例）
   */
  private async sendWebhookAlert(title: string, data: any): Promise<void> {
    const webhookUrl = process.env['ALERT_WEBHOOK_URL'];
    
    if (!webhookUrl) {
      return;
    }

    try {
      await firstValueFrom(
        this.httpService.post(webhookUrl, {
          title,
          data,
          timestamp: new Date().toISOString(),
          service: 'InkFlow Gateway',
        }),
      );
    } catch (error) {
      this.logger.error(`发送 Webhook 告警失败: ${error.message}`);
    }
  }

  /**
   * 获取服务状态摘要
   */
  async getServicesSummary(): Promise<any> {
    const results = await this.checkAllServices();
    const metrics = await this.getSystemMetrics();

    return {
      services: results,
      system: metrics,
      timestamp: new Date(),
    };
  }
}
