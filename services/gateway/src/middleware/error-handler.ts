import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * 全局错误处理中间件
 * 捕获所有未处理的错误并返回统一的错误响应
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // 记录错误
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
  });

  // 返回错误响应
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env['NODE_ENV'] === 'production' 
      ? '服务器内部错误' 
      : err.message,
  });
}
