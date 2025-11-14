import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';

/**
 * 安全头部中间件
 * 使用 Helmet 添加各种安全相关的 HTTP 头
 */
export const securityHeadersMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

/**
 * 请求大小限制中间件
 */
export function requestSizeLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const contentLength = req.headers['content-length'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength && parseInt(contentLength) > maxSize) {
    res.status(413).json({
      error: 'Payload Too Large',
      message: '请求体过大',
      maxSize: `${maxSize / 1024 / 1024}MB`,
    });
    return;
  }

  next();
}

/**
 * IP 白名单中间件（用于管理员操作）
 */
export function ipWhitelistMiddleware(allowedIps: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || '';

    if (!allowedIps.includes(clientIp) && !allowedIps.includes('*')) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'IP 地址未授权',
      });
      return;
    }

    next();
  };
}

/**
 * 操作审计日志中间件
 */
export function auditLogMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  // 记录敏感操作
  const sensitiveOperations = [
    'deleteUser',
    'deletePost',
    'updateUserRole',
    'saveThemeSettings',
    'createOrder',
  ];

  const operationName = req.body?.operationName;

  if (operationName && sensitiveOperations.includes(operationName)) {
    console.log('[AUDIT]', {
      timestamp: new Date().toISOString(),
      operation: operationName,
      userId: req.user?.id,
      userRole: req.user?.role,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  next();
}

/**
 * GraphQL 查询复杂度限制中间件
 * 
 * 根据用户角色设置不同的限制：
 * - 匿名用户: 深度 5 层，字段 20 个，复杂度 100
 * - 普通用户: 深度 8 层，字段 40 个，复杂度 200
 * - 订阅用户: 深度 10 层，字段 60 个，复杂度 300
 * - 管理员: 深度 15 层，字段 100 个，复杂度 500
 */
export function queryComplexityMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const query = req.body?.query || '';
  const userRole = req.user?.role;
  const hasMembership = req.user?.membershipTier !== undefined && req.user?.membershipTier !== null;

  // 根据用户角色设置限制
  let maxDepth: number;
  let maxFields: number;
  let maxComplexity: number;

  if (userRole === 'ADMIN') {
    maxDepth = 15;
    maxFields = 100;
    maxComplexity = 500;
  } else if (hasMembership) {
    // 订阅用户
    maxDepth = 10;
    maxFields = 60;
    maxComplexity = 300;
  } else if (userRole === 'USER' || userRole === 'AUTHOR' || userRole === 'EDITOR') {
    // 普通注册用户
    maxDepth = 8;
    maxFields = 40;
    maxComplexity = 200;
  } else {
    // 匿名用户或访客
    maxDepth = 5;
    maxFields = 20;
    maxComplexity = 100;
  }

  // 计算查询指标
  const depth = calculateQueryDepth(query);
  const fieldCount = calculateFieldCount(query);
  const complexity = calculateQueryComplexity(query);

  // 检查深度限制
  if (depth > maxDepth) {
    res.status(400).json({
      error: 'Query Too Complex',
      message: `查询深度过大（当前 ${depth} 层，最大 ${maxDepth} 层）`,
      code: 'QUERY_DEPTH_EXCEEDED',
    });
    return;
  }

  // 检查字段数量限制
  if (fieldCount > maxFields) {
    res.status(400).json({
      error: 'Query Too Complex',
      message: `查询字段过多（当前 ${fieldCount} 个，最大 ${maxFields} 个）`,
      code: 'QUERY_FIELDS_EXCEEDED',
    });
    return;
  }

  // 检查复杂度限制
  if (complexity > maxComplexity) {
    res.status(400).json({
      error: 'Query Too Complex',
      message: `查询复杂度过高（当前 ${complexity}，最大 ${maxComplexity}）`,
      code: 'QUERY_COMPLEXITY_EXCEEDED',
    });
    return;
  }

  next();
}

/**
 * 计算 GraphQL 查询深度
 */
function calculateQueryDepth(query: string): number {
  let depth = 0;
  let maxDepth = 0;

  for (const char of query) {
    if (char === '{') {
      depth++;
      maxDepth = Math.max(maxDepth, depth);
    } else if (char === '}') {
      depth--;
    }
  }

  return maxDepth;
}

/**
 * 计算查询字段数量
 */
function calculateFieldCount(query: string): number {
  // 匹配字段名（排除 query、mutation、fragment 等关键字）
  const fieldPattern = /\b(?!query|mutation|fragment|on|__typename)\w+\s*(?:\(|{)/g;
  const matches = query.match(fieldPattern) || [];
  return matches.length;
}

/**
 * 计算查询复杂度
 * 
 * 复杂度计算规则：
 * - 每个字段: 1 分
 * - 每层嵌套: 额外 2 分
 * - 列表字段: 额外 5 分
 * - 带参数的字段: 额外 1 分
 */
function calculateQueryComplexity(query: string): number {
  let complexity = 0;
  let depth = 0;

  // 计算字段数量
  const fieldCount = calculateFieldCount(query);
  complexity += fieldCount;

  // 计算嵌套深度的额外复杂度
  for (const char of query) {
    if (char === '{') {
      depth++;
      complexity += depth * 2; // 每层嵌套增加复杂度
    } else if (char === '}') {
      depth--;
    }
  }

  // 检测列表查询（通常有 limit、offset 等参数）
  const listPatterns = [
    /\b(posts|users|comments|orders|subscriptions)\s*\(/gi,
    /\blimit\s*:/gi,
    /\boffset\s*:/gi,
  ];

  listPatterns.forEach(pattern => {
    const matches = query.match(pattern) || [];
    complexity += matches.length * 5;
  });

  // 检测带参数的字段
  const argsPattern = /\w+\s*\([^)]+\)/g;
  const argsMatches = query.match(argsPattern) || [];
  complexity += argsMatches.length;

  return complexity;
}
