import { BaseError } from './base-error';

/**
 * 业务逻辑错误
 */
export class BusinessError extends BaseError {
  constructor(message: string, code: string = 'BUSINESS_ERROR', details?: any) {
    super(message, code, 400, true, details);
  }
}

/**
 * 验证错误
 */
export class ValidationError extends BaseError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, true, details);
  }
}

/**
 * 认证错误
 */
export class AuthenticationError extends BaseError {
  constructor(message: string = '认证失败', details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, true, details);
  }
}

/**
 * 授权错误（权限不足）
 */
export class AuthorizationError extends BaseError {
  constructor(message: string = '权限不足', details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, true, details);
  }
}

/**
 * 资源未找到错误
 */
export class NotFoundError extends BaseError {
  constructor(resource: string = '资源', details?: any) {
    super(`${resource}未找到`, 'NOT_FOUND', 404, true, details);
  }
}

/**
 * 冲突错误（如重复创建）
 */
export class ConflictError extends BaseError {
  constructor(message: string, details?: any) {
    super(message, 'CONFLICT', 409, true, details);
  }
}

/**
 * 速率限制错误
 */
export class RateLimitError extends BaseError {
  constructor(message: string = '请求过于频繁，请稍后再试', details?: any) {
    super(message, 'RATE_LIMIT_EXCEEDED', 429, true, details);
  }
}

/**
 * 内部服务器错误
 */
export class InternalServerError extends BaseError {
  constructor(message: string = '服务器内部错误', details?: any) {
    super(message, 'INTERNAL_SERVER_ERROR', 500, false, details);
  }
}

/**
 * 服务不可用错误
 */
export class ServiceUnavailableError extends BaseError {
  constructor(message: string = '服务暂时不可用', details?: any) {
    super(message, 'SERVICE_UNAVAILABLE', 503, true, details);
  }
}

/**
 * 数据库错误
 */
export class DatabaseError extends BaseError {
  constructor(message: string = '数据库操作失败', details?: any) {
    super(message, 'DATABASE_ERROR', 500, false, details);
  }
}

/**
 * 外部服务错误
 */
export class ExternalServiceError extends BaseError {
  constructor(service: string, message: string, details?: any) {
    super(`${service}服务错误: ${message}`, 'EXTERNAL_SERVICE_ERROR', 502, true, details);
  }
}
