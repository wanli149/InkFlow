import * as winston from 'winston';
import { ElasticsearchTransport } from 'winston-elasticsearch';

/**
 * 结构化日志服务
 * 
 * 功能：
 * 1. 统一的日志格式（JSON）
 * 2. 自动添加上下文信息（服务名、追踪 ID）
 * 3. 支持多种输出（控制台、文件、Elasticsearch）
 * 4. 日志级别管理
 * 5. 敏感信息脱敏
 * 
 * 日志格式：
 * ```json
 * {
 *   "timestamp": "2025-01-09T10:30:00.000Z",
 *   "level": "info",
 *   "service": "content-service",
 *   "message": "Post created successfully",
 *   "context": {
 *     "postId": "123",
 *     "userId": "456"
 *   },
 *   "trace": {
 *     "traceId": "abc123",
 *     "spanId": "def456"
 *   }
 * }
 * ```
 */
export class StructuredLogger {
  private logger: winston.Logger;
  private serviceName: string;

  constructor(serviceName: string) {
    this.serviceName = serviceName;
    this.logger = this.createLogger();
  }

  /**
   * 创建 Winston Logger 实例
   */
  private createLogger(): winston.Logger {
    const transports: winston.transport[] = [];

    // 控制台输出（开发环境）
    if (process.env['NODE_ENV'] !== 'production') {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.timestamp(),
            winston.format.printf(({ timestamp, level, message, ...meta }: any) => {
              return `${timestamp} [${level}] ${message} ${
                Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
              }`;
            }),
          ),
        }),
      );
    }

    // 文件输出
    transports.push(
      new winston.transports.File({
        filename: `logs/${this.serviceName}-error.log`,
        level: 'error',
        format: winston.format.json(),
      }),
      new winston.transports.File({
        filename: `logs/${this.serviceName}-combined.log`,
        format: winston.format.json(),
      }),
    );

    // Elasticsearch 输出（生产环境）
    if (process.env['ELASTICSEARCH_URL']) {
      transports.push(
        new ElasticsearchTransport({
          level: 'info',
          clientOpts: {
            node: process.env['ELASTICSEARCH_URL'],
            auth: {
              username: process.env['ELASTICSEARCH_USERNAME'] || 'elastic',
              password: process.env['ELASTICSEARCH_PASSWORD'] || '',
            },
          },
          index: `inkflow-${this.serviceName}`,
          transformer: (logData: any) => {
            return {
              '@timestamp': new Date().toISOString(),
              severity: logData.level,
              message: logData.message,
              service: this.serviceName,
              ...logData.meta,
            };
          },
        }),
      );
    }

    return winston.createLogger({
      level: process.env['LOG_LEVEL'] || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
      ),
      defaultMeta: {
        service: this.serviceName,
        environment: process.env['NODE_ENV'] || 'development',
      },
      transports,
    });
  }

  /**
   * 记录 info 级别日志
   */
  info(message: string, context?: Record<string, any>): void {
    this.logger.info(message, this.sanitizeContext(context));
  }

  /**
   * 记录 warn 级别日志
   */
  warn(message: string, context?: Record<string, any>): void {
    this.logger.warn(message, this.sanitizeContext(context));
  }

  /**
   * 记录 error 级别日志
   */
  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.logger.error(message, {
      ...this.sanitizeContext(context),
      errorDetails: {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
      },
    });
  }

  /**
   * 记录 debug 级别日志
   */
  debug(message: string, context?: Record<string, any>): void {
    this.logger.debug(message, this.sanitizeContext(context));
  }

  /**
   * 记录 HTTP 请求日志
   */
  logHttpRequest(req: any, res: any, duration: number): void {
    this.info('HTTP Request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.id,
    });
  }

  /**
   * 记录 GraphQL 查询日志
   */
  logGraphQLQuery(
    operation: string,
    type: string,
    duration: number,
    complexity: number,
    userId?: string,
  ): void {
    this.info('GraphQL Query', {
      operation,
      type,
      duration,
      complexity,
      userId,
    });
  }

  /**
   * 记录数据库查询日志
   */
  logDatabaseQuery(query: string, duration: number, params?: any[]): void {
    // 只在 debug 模式记录查询详情
    if (process.env['LOG_LEVEL'] === 'debug') {
      this.debug('Database Query', {
        query: this.sanitizeQuery(query),
        duration,
        params: this.sanitizeParams(params),
      });
    }

    // 记录慢查询
    if (duration > 1000) {
      this.warn('Slow Database Query', {
        query: this.sanitizeQuery(query),
        duration,
      });
    }
  }

  /**
   * 记录业务事件
   */
  logBusinessEvent(event: string, data: Record<string, any>): void {
    this.info(`Business Event: ${event}`, {
      event,
      ...this.sanitizeContext(data),
    });
  }

  /**
   * 记录安全事件
   */
  logSecurityEvent(event: string, severity: 'low' | 'medium' | 'high', data: Record<string, any>): void {
    const context = {
      eventName: event,
      severity,
      ...this.sanitizeContext(data),
    };
    
    if (severity === 'high') {
      this.error(`Security Event: ${event}`, undefined, context);
    } else if (severity === 'medium') {
      this.warn(`Security Event: ${event}`, context);
    } else {
      this.info(`Security Event: ${event}`, context);
    }
  }

  /**
   * 脱敏上下文信息
   */
  private sanitizeContext(context?: Record<string, any>): Record<string, any> {
    if (!context) return {};

    const sanitized = { ...context };
    const sensitiveKeys = ['password', 'token', 'secret', 'apiKey', 'creditCard'];

    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some((sk) => key.toLowerCase().includes(sk.toLowerCase()))) {
        sanitized[key] = '***REDACTED***';
      }
    }

    return sanitized;
  }

  /**
   * 脱敏 SQL 查询
   */
  private sanitizeQuery(query: string): string {
    // 移除敏感的 WHERE 条件值
    return query.replace(/password\s*=\s*'[^']*'/gi, "password = '***'");
  }

  /**
   * 脱敏查询参数
   */
  private sanitizeParams(params?: any[]): any[] {
    if (!params) return [];
    return params.map((param) => {
      if (typeof param === 'string' && param.length > 50) {
        return param.substring(0, 50) + '...';
      }
      return param;
    });
  }

  /**
   * 添加追踪信息
   */
  withTrace(traceId: string, spanId: string): StructuredLogger {
    const childLogger = Object.create(this);
    childLogger.logger = this.logger.child({
      trace: { traceId, spanId },
    });
    return childLogger;
  }
}

/**
 * 创建日志实例的工厂函数
 */
export function createLogger(serviceName: string): StructuredLogger {
  return new StructuredLogger(serviceName);
}
