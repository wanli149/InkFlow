import { Request, Response, NextFunction } from 'express';
import { trace, context, SpanStatusCode } from '@opentelemetry/api';
import { injectTraceContext } from '@inkflow/shared-utils';

/**
 * 分布式追踪中间件
 * 
 * 功能：
 * 1. 为每个 HTTP 请求创建 Root Span
 * 2. 提取和传播 Trace Context
 * 3. 记录请求和响应信息
 * 4. 处理错误追踪
 * 
 * 使用方式：
 * ```typescript
 * app.use(tracingMiddleware);
 * ```
 */
export function tracingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const tracer = trace.getTracer('gateway');
  
  // 创建 Span
  const span = tracer.startSpan(`HTTP ${req.method} ${req.path}`, {
    attributes: {
      'http.method': req.method,
      'http.url': req.url,
      'http.target': req.path,
      'http.host': req.hostname,
      'http.scheme': req.protocol,
      'http.user_agent': req.get('user-agent') || 'unknown',
      'http.client_ip': req.ip,
    },
  });

  // 将 Span 注入到 Context
  const ctx = trace.setSpan(context.active(), span);

  // 将 Trace Context 注入到请求对象（用于传递给下游服务）
  req.headers = injectTraceContext(req.headers as Record<string, string>);

  // 记录响应
  const originalSend = res.send;
  res.send = function (body: any) {
    span.setAttribute('http.status_code', res.statusCode);
    span.setAttribute('http.response_content_length', Buffer.byteLength(body || ''));

    if (res.statusCode >= 400) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: `HTTP ${res.statusCode}`,
      });
    } else {
      span.setStatus({ code: SpanStatusCode.OK });
    }

    span.end();
    return originalSend.call(this, body);
  };

  // 在 Context 中执行后续中间件
  context.with(ctx, () => {
    next();
  });
}

/**
 * GraphQL 操作追踪中间件
 * 
 * 记录 GraphQL 查询的详细信息
 */
export function graphqlTracingMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.path !== '/graphql') {
    return next();
  }

  const tracer = trace.getTracer('gateway');
  const span = trace.getActiveSpan();

  if (span && req.body) {
    const { query, operationName, variables } = req.body;

    // 添加 GraphQL 特定属性
    span.setAttribute('graphql.operation.name', operationName || 'anonymous');
    span.setAttribute('graphql.operation.type', query?.trim().startsWith('mutation') ? 'mutation' : 'query');

    // 在开发环境记录查询详情
    if (process.env['NODE_ENV'] === 'development') {
      span.setAttribute('graphql.query', query);
      span.setAttribute('graphql.variables', JSON.stringify(variables));
    }
  }

  next();
}
