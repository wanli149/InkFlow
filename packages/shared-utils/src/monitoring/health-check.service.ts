/**
 * 健康检查服务
 * 用于监控服务和依赖项的健康状态
 */

import { createLogger } from '../logging/structured-logger';
import { AlertService, AlertLevel } from './alert.service';

const logger = createLogger('health-check');

/**
 * 健康状态
 */
export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
}

/**
 * 健康检查结果
 */
export interface HealthCheckResult {
  /**
   * 检查名称
   */
  name: string;

  /**
   * 健康状态
   */
  status: HealthStatus;

  /**
   * 响应时间（毫秒）
   */
  responseTime: number;

  /**
   * 错误消息
   */
  error?: string;

  /**
   * 额外信息
   */
  details?: Record<string, any>;

  /**
   * 检查时间
   */
  timestamp: Date;
}

/**
 * 整体健康状态
 */
export interface OverallHealth {
  /**
   * 整体状态
   */
  status: HealthStatus;

  /**
   * 服务名称
   */
  service: string;

  /**
   * 版本
   */
  version?: string;

  /**
   * 运行时间（秒）
   */
  uptime: number;

  /**
   * 各项检查结果
   */
  checks: HealthCheckResult[];

  /**
   * 检查时间
   */
  timestamp: Date;
}

/**
 * 健康检查函数类型
 */
export type HealthCheckFunction = () => Promise<{
  status: HealthStatus;
  details?: Record<string, any>;
}>;

/**
 * 健康检查配置
 */
export interface HealthCheckConfig {
  /**
   * 检查间隔（毫秒）
   */
  interval?: number;

  /**
   * 超时时间（毫秒）
   */
  timeout?: number;

  /**
   * 是否启用自动检查
   */
  autoCheck?: boolean;

  /**
   * 是否启用告警
   */
  enableAlerts?: boolean;

  /**
   * 告警服务
   */
  alertService?: AlertService;
}

/**
 * 健康检查服务
 */
export class HealthCheckService {
  private checks: Map<string, HealthCheckFunction> = new Map();
  private config: Required<HealthCheckConfig>;
  private checkTimer?: NodeJS.Timeout;
  private startTime: number = Date.now();
  private serviceName: string;
  private lastResults: Map<string, HealthCheckResult> = new Map();

  constructor(serviceName: string, config: HealthCheckConfig = {}) {
    this.serviceName = serviceName;
    this.config = {
      interval: config.interval || 30000, // 默认 30 秒
      timeout: config.timeout || 5000, // 默认 5 秒
      autoCheck: config.autoCheck ?? true,
      enableAlerts: config.enableAlerts ?? true,
      alertService: config.alertService || null as any,
    };
  }

  /**
   * 注册健康检查
   */
  register(name: string, checkFn: HealthCheckFunction): void {
    this.checks.set(name, checkFn);
    logger.debug('Health check registered', { name });
  }

  /**
   * 注销健康检查
   */
  unregister(name: string): void {
    this.checks.delete(name);
    logger.debug('Health check unregistered', { name });
  }

  /**
   * 启动自动检查
   */
  start(): void {
    if (this.config.autoCheck && !this.checkTimer) {
      this.checkTimer = setInterval(() => {
        this.checkAll().catch((error) => {
          logger.error('Health check failed', error);
        });
      }, this.config.interval);

      logger.info('Health check service started', {
        interval: this.config.interval,
        timeout: this.config.timeout,
      });
    }
  }

  /**
   * 停止自动检查
   */
  stop(): void {
    if (this.checkTimer) {
      clearInterval(this.checkTimer);
      this.checkTimer = undefined;
      logger.info('Health check service stopped');
    }
  }

  /**
   * 执行所有健康检查
   */
  async checkAll(): Promise<OverallHealth> {
    const results: HealthCheckResult[] = [];

    for (const [name, checkFn] of this.checks.entries()) {
      const result = await this.executeCheck(name, checkFn);
      results.push(result);
      this.lastResults.set(name, result);

      // 检查状态变化并发送告警
      await this.checkStatusChange(name, result);
    }

    const overallStatus = this.calculateOverallStatus(results);

    return {
      status: overallStatus,
      service: this.serviceName,
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      checks: results,
      timestamp: new Date(),
    };
  }

  /**
   * 执行单个健康检查
   */
  async check(name: string): Promise<HealthCheckResult> {
    const checkFn = this.checks.get(name);
    if (!checkFn) {
      throw new Error(`Health check not found: ${name}`);
    }

    return this.executeCheck(name, checkFn);
  }

  /**
   * 获取整体健康状态
   */
  async getHealth(): Promise<OverallHealth> {
    return this.checkAll();
  }

  /**
   * 执行检查
   */
  private async executeCheck(
    name: string,
    checkFn: HealthCheckFunction
  ): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      const result = await this.executeWithTimeout(checkFn());
      const responseTime = Date.now() - startTime;

      return {
        name,
        status: result.status,
        responseTime,
        details: result.details,
        timestamp: new Date(),
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      return {
        name,
        status: HealthStatus.UNHEALTHY,
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      };
    }
  }

  /**
   * 带超时的执行
   */
  private async executeWithTimeout<T>(promise: Promise<T>): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new Error('Health check timeout')),
          this.config.timeout
        )
      ),
    ]);
  }

  /**
   * 计算整体状态
   */
  private calculateOverallStatus(results: HealthCheckResult[]): HealthStatus {
    if (results.length === 0) {
      return HealthStatus.HEALTHY;
    }

    const hasUnhealthy = results.some((r) => r.status === HealthStatus.UNHEALTHY);
    const hasDegraded = results.some((r) => r.status === HealthStatus.DEGRADED);

    if (hasUnhealthy) {
      return HealthStatus.UNHEALTHY;
    }

    if (hasDegraded) {
      return HealthStatus.DEGRADED;
    }

    return HealthStatus.HEALTHY;
  }

  /**
   * 检查状态变化并发送告警
   */
  private async checkStatusChange(
    name: string,
    current: HealthCheckResult
  ): Promise<void> {
    if (!this.config.enableAlerts || !this.config.alertService) {
      return;
    }

    const previous = this.lastResults.get(name);

    // 首次检查，不发送告警
    if (!previous) {
      return;
    }

    // 状态变化
    if (previous.status !== current.status) {
      const level = this.getAlertLevel(current.status);
      const title = `Health Check Status Changed: ${name}`;
      const message = `Status changed from ${previous.status} to ${current.status}`;

      await this.config.alertService.send({
        level,
        title,
        message,
        service: this.serviceName,
        data: {
          check: name,
          previousStatus: previous.status,
          currentStatus: current.status,
          responseTime: current.responseTime,
          error: current.error,
        },
      });
    }

    // 响应时间异常
    if (current.responseTime > this.config.timeout * 0.8) {
      await this.config.alertService.warning(
        `Slow Health Check: ${name}`,
        `Response time: ${current.responseTime}ms (threshold: ${this.config.timeout}ms)`,
        {
          check: name,
          responseTime: current.responseTime,
          threshold: this.config.timeout,
        }
      );
    }
  }

  /**
   * 获取告警级别
   */
  private getAlertLevel(status: HealthStatus): AlertLevel {
    switch (status) {
      case HealthStatus.HEALTHY:
        return AlertLevel.INFO;
      case HealthStatus.DEGRADED:
        return AlertLevel.WARNING;
      case HealthStatus.UNHEALTHY:
        return AlertLevel.ERROR;
      default:
        return AlertLevel.WARNING;
    }
  }
}

/**
 * 常用健康检查函数
 */
export class CommonHealthChecks {
  /**
   * 数据库健康检查
   */
  static database(prisma: any): HealthCheckFunction {
    return async () => {
      try {
        await prisma.$queryRaw`SELECT 1`;
        return { status: HealthStatus.HEALTHY };
      } catch (error) {
        return {
          status: HealthStatus.UNHEALTHY,
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        };
      }
    };
  }

  /**
   * Redis 健康检查
   */
  static redis(redis: any): HealthCheckFunction {
    return async () => {
      try {
        await redis.ping();
        return { status: HealthStatus.HEALTHY };
      } catch (error) {
        return {
          status: HealthStatus.UNHEALTHY,
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        };
      }
    };
  }

  /**
   * HTTP 服务健康检查
   */
  static httpService(url: string): HealthCheckFunction {
    return async () => {
      try {
        const response = await fetch(url, { method: 'GET' });
        if (response.ok) {
          return { status: HealthStatus.HEALTHY };
        } else {
          return {
            status: HealthStatus.DEGRADED,
            details: { statusCode: response.status },
          };
        }
      } catch (error) {
        return {
          status: HealthStatus.UNHEALTHY,
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        };
      }
    };
  }

  /**
   * 内存使用健康检查
   */
  static memory(thresholdPercent: number = 90): HealthCheckFunction {
    return async () => {
      const usage = process.memoryUsage();
      const heapUsedPercent = (usage.heapUsed / usage.heapTotal) * 100;

      if (heapUsedPercent > thresholdPercent) {
        return {
          status: HealthStatus.DEGRADED,
          details: {
            heapUsedPercent: heapUsedPercent.toFixed(2),
            heapUsed: usage.heapUsed,
            heapTotal: usage.heapTotal,
          },
        };
      }

      return {
        status: HealthStatus.HEALTHY,
        details: {
          heapUsedPercent: heapUsedPercent.toFixed(2),
        },
      };
    };
  }

  /**
   * 磁盘空间健康检查
   */
  static diskSpace(path: string = '/', thresholdPercent: number = 90): HealthCheckFunction {
    return async () => {
      // 注意：需要安装 check-disk-space 包
      // const diskSpace = await checkDiskSpace(path);
      // const usedPercent = ((diskSpace.size - diskSpace.free) / diskSpace.size) * 100;

      // 简化版本，仅返回健康状态
      return { status: HealthStatus.HEALTHY };
    };
  }
}

/**
 * 创建健康检查服务
 */
export function createHealthCheckService(
  serviceName: string,
  config?: HealthCheckConfig
): HealthCheckService {
  return new HealthCheckService(serviceName, config);
}
