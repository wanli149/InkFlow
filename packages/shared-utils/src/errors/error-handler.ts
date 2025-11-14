import { Logger } from '@nestjs/common';
import { BaseError } from './base-error';
import { InternalServerError } from './business-errors';

/**
 * 错误处理器
 */
export class ErrorHandler {
  private static logger = new Logger('ErrorHandler');

  /**
   * 处理错误
   */
  static handle(error: Error | BaseError): BaseError {
    // 如果已经是 BaseError，直接返回
    if (error instanceof BaseError) {
      this.logError(error);
      return error;
    }

    // 转换为 InternalServerError
    const internalError = new InternalServerError(
      error.message || '未知错误',
      { originalError: error.name, stack: error.stack },
    );

    this.logError(internalError);
    return internalError;
  }

  /**
   * 记录错误日志
   */
  private static logError(error: BaseError): void {
    const logData = {
      name: error.name,
      message: error.message,
      code: error.code,
      statusCode: error.statusCode,
      timestamp: error.timestamp,
      details: error.details,
      stack: error.stack,
    };

    if (error.isOperational) {
      this.logger.warn('Operational error occurred', logData);
    } else {
      this.logger.error('Non-operational error occurred', logData);
    }
  }

  /**
   * 格式化错误响应
   */
  static formatErrorResponse(error: BaseError, includeStack: boolean = false) {
    const response: any = {
      success: false,
      error: {
        name: error.name,
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        timestamp: error.timestamp,
      },
    };

    if (error.details) {
      response.error.details = error.details;
    }

    if (includeStack && error.stack) {
      response.error.stack = error.stack;
    }

    return response;
  }

  /**
   * 判断是否为操作性错误
   */
  static isOperationalError(error: Error): boolean {
    if (error instanceof BaseError) {
      return error.isOperational;
    }
    return false;
  }
}
