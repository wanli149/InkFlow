import { Injectable, LoggerService } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  context?: string;
  trace?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class LoggingService implements LoggerService {
  private readonly logsDir: string;
  private readonly serviceName: string;

  constructor() {
    this.serviceName = process.env['SERVICE_NAME'] || 'gateway';
    this.logsDir = process.env['LOGS_DIR'] || path.join(process.cwd(), 'logs');
    this.ensureLogsDirectory();
  }

  /**
   * 确保日志目录存在
   */
  private ensureLogsDirectory(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  /**
   * 写入日志到文件
   */
  private writeToFile(entry: LogEntry): void {
    const date = new Date().toISOString().split('T')[0];
    const filename = `${this.serviceName}-${date}.log`;
    const filepath = path.join(this.logsDir, filename);

    const logLine = JSON.stringify(entry) + '\n';

    fs.appendFile(filepath, logLine, (err) => {
      if (err) {
        console.error('写入日志文件失败:', err);
      }
    });
  }

  /**
   * 格式化日志输出到控制台
   */
  private formatConsoleOutput(entry: LogEntry): string {
    const colors = {
      error: '\x1b[31m', // 红色
      warn: '\x1b[33m',  // 黄色
      info: '\x1b[36m',  // 青色
      debug: '\x1b[90m', // 灰色
    };
    const reset = '\x1b[0m';

    const color = colors[entry.level] || '';
    const contextStr = entry.context ? ` [${entry.context}]` : '';
    
    return `${color}[${entry.timestamp}] [${entry.level.toUpperCase()}]${contextStr} ${entry.message}${reset}`;
  }

  /**
   * 创建日志条目
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: string,
    trace?: string,
    metadata?: Record<string, any>,
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      service: this.serviceName,
      message,
      context,
      trace,
      metadata,
    };
  }

  /**
   * 记录日志
   */
  private log(
    level: LogLevel,
    message: string,
    context?: string,
    trace?: string,
    metadata?: Record<string, any>,
  ): void {
    const entry = this.createLogEntry(level, message, context, trace, metadata);

    // 输出到控制台
    console.log(this.formatConsoleOutput(entry));

    // 写入文件
    this.writeToFile(entry);
  }

  /**
   * 记录普通日志
   */
  log(message: string, context?: string): void {
    this.log(LogLevel.INFO, message, context);
  }

  /**
   * 记录错误日志
   */
  error(message: string, trace?: string, context?: string): void {
    this.log(LogLevel.ERROR, message, context, trace);
  }

  /**
   * 记录警告日志
   */
  warn(message: string, context?: string): void {
    this.log(LogLevel.WARN, message, context);
  }

  /**
   * 记录调试日志
   */
  debug(message: string, context?: string): void {
    if (process.env['NODE_ENV'] === 'development') {
      this.log(LogLevel.DEBUG, message, context);
    }
  }

  /**
   * 记录详细日志
   */
  verbose(message: string, context?: string): void {
    this.debug(message, context);
  }

  /**
   * 记录 HTTP 请求
   */
  logRequest(
    method: string,
    url: string,
    statusCode: number,
    duration: number,
    userId?: string,
  ): void {
    const metadata = {
      method,
      url,
      statusCode,
      duration,
      userId,
    };

    this.log(
      LogLevel.INFO,
      `${method} ${url} ${statusCode} - ${duration}ms`,
      'HTTP',
      undefined,
      metadata,
    );
  }

  /**
   * 记录 GraphQL 操作
   */
  logGraphQLOperation(
    operationName: string,
    operationType: string,
    duration: number,
    userId?: string,
    error?: string,
  ): void {
    const metadata = {
      operationName,
      operationType,
      duration,
      userId,
      error,
    };

    const level = error ? LogLevel.ERROR : LogLevel.INFO;
    const message = error
      ? `GraphQL ${operationType} ${operationName} failed: ${error}`
      : `GraphQL ${operationType} ${operationName} - ${duration}ms`;

    this.log(level, message, 'GraphQL', undefined, metadata);
  }

  /**
   * 记录数据库查询
   */
  logDatabaseQuery(
    query: string,
    duration: number,
    error?: string,
  ): void {
    const metadata = {
      query: query.substring(0, 200), // 限制长度
      duration,
      error,
    };

    const level = error ? LogLevel.ERROR : LogLevel.DEBUG;
    const message = error
      ? `Database query failed: ${error}`
      : `Database query - ${duration}ms`;

    this.log(level, message, 'Database', undefined, metadata);
  }

  /**
   * 清理旧日志文件（保留最近 30 天）
   */
  async cleanOldLogs(daysToKeep: number = 30): Promise<void> {
    try {
      const files = fs.readdirSync(this.logsDir);
      const now = Date.now();
      const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

      for (const file of files) {
        if (!file.endsWith('.log')) continue;

        const filepath = path.join(this.logsDir, file);
        const stats = fs.statSync(filepath);
        const age = now - stats.mtime.getTime();

        if (age > maxAge) {
          fs.unlinkSync(filepath);
          this.log(LogLevel.INFO, `删除旧日志文件: ${file}`, 'LogCleanup');
        }
      }
    } catch (error) {
      this.error(`清理日志文件失败: ${error.message}`, error.stack, 'LogCleanup');
    }
  }
}
