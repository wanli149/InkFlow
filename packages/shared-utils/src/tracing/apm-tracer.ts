import { trace, context, SpanStatusCode, Span } from '@opentelemetry/api';
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

// Use require to avoid TypeScript module resolution issues
const { Resource } = require('@opentelemetry/resources');
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { GraphQLInstrumentation } from '@opentelemetry/instrumentation-graphql';
import { PrismaInstrumentation } from '@prisma/instrumentation';
import { registerInstrumentations } from '@opentelemetry/instrumentation';

/**
 * APM 分布式追踪服务
 * 
 * 功能：
 * 1. 自动追踪 HTTP 请求
 * 2. 追踪 GraphQL 查询
 * 3. 追踪数据库查询
 * 4. 跨服务追踪（通过 Trace Context 传播）
 * 5. 性能分析和瓶颈识别
 * 
 * 技术栈：
 * - OpenTelemetry: 标准的追踪协议
 * - Jaeger: 追踪数据存储和可视化
 * 
 * 使用方式：
 * ```typescript
 * // 在服务启动时初始化
 * const tracer = initializeTracing('content-service');
 * 
 * // 手动创建 Span
 * const span = tracer.startSpan('processPayment');
 * try {
 *   // 业务逻辑
 *   span.setStatus({ code: SpanStatusCode.OK });
 * } catch (error) {
 *   span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
 *   throw error;
 * } finally {
 *   span.end();
 * }
 * ```
 */

/**
 * 初始化分布式追踪
 * 
 * @param serviceName - 服务名称
 * @param jaegerEndpoint - Jaeger Collector 端点
 * @returns Tracer 实例
 */
export function initializeTracing(
  serviceName: string,
  jaegerEndpoint?: string,
) {
  // 创建 Resource（服务标识）
  const resource = new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
    [SemanticResourceAttributes.SERVICE_VERSION]: process.env['SERVICE_VERSION'] || '1.0.0',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: process.env['NODE_ENV'] || 'development',
  });

  // 创建 Tracer Provider
  const provider = new NodeTracerProvider({
    resource,
  });

  // 配置 Jaeger Exporter
  const jaegerExporter = new JaegerExporter({
    endpoint: jaegerEndpoint || process.env['JAEGER_ENDPOINT'] || 'http://localhost:14268/api/traces',
    // 或使用 Agent 模式
    // host: process.env['JAEGER_AGENT_HOST'] || 'localhost',
    // port: parseInt(process.env['JAEGER_AGENT_PORT'] || '6832', 10),
  });

  // 添加 Span Processor（批量发送）
  (provider as any).addSpanProcessor(new BatchSpanProcessor(jaegerExporter, {
    maxQueueSize: 100,
    maxExportBatchSize: 10,
    scheduledDelayMillis: 500,
  }));

  // 注册 Provider
  provider.register();

  // 注册自动 Instrumentation
  registerInstrumentations({
    instrumentations: [
      // HTTP 请求追踪
      new HttpInstrumentation({
        requestHook: (span: any, request: any) => {
          span.setAttribute('http.user_agent', request.headers?.['user-agent'] || 'unknown');
        },
      }),
      // Express 框架追踪
      new ExpressInstrumentation(),
      // GraphQL 查询追踪
      new GraphQLInstrumentation({
        mergeItems: true,
        allowValues: process.env['NODE_ENV'] === 'development',
      }),
      // Prisma 数据库追踪
      new PrismaInstrumentation(),
    ],
  });

  // 使用 Logger 而不是 console.log
  if (process.env['NODE_ENV'] !== 'test') {
    // eslint-disable-next-line no-console
    console.info(`✅ Distributed tracing initialized for ${serviceName}`);
    // eslint-disable-next-line no-console
    console.info(`📊 Jaeger UI: http://localhost:16686`);
  }

  return trace.getTracer(serviceName);
}

/**
 * 创建自定义 Span
 * 
 * @param name - Span 名称
 * @param fn - 要追踪的函数
 * @param attributes - 自定义属性
 */
export async function withSpan<T>(
  name: string,
  fn: (span: Span) => Promise<T>,
  attributes?: Record<string, string | number | boolean>,
): Promise<T> {
  const tracer = trace.getTracer('default');
  const span = tracer.startSpan(name);

  // 添加自定义属性
  if (attributes) {
    Object.entries(attributes).forEach(([key, value]) => {
      span.setAttribute(key, value);
    });
  }

  try {
    const result = await context.with(trace.setSpan(context.active(), span), () => fn(span));
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (error: any) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error.message,
    });
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}

/**
 * 从 HTTP Headers 中提取 Trace Context
 * 
 * 用于跨服务追踪
 */
export function extractTraceContext(headers: Record<string, string>): {
  traceId?: string | undefined;
  spanId?: string | undefined;
} {
  // W3C Trace Context 格式
  const traceparent = headers['traceparent'];
  if (traceparent) {
    const parts = traceparent.split('-');
    return {
      traceId: parts[1] || undefined,
      spanId: parts[2] || undefined,
    };
  }

  // Jaeger 格式（备用）
  const uberTraceId = headers['uber-trace-id'];
  if (uberTraceId) {
    const parts = uberTraceId.split(':');
    return {
      traceId: parts[0] || undefined,
      spanId: parts[1] || undefined,
    };
  }

  return {};
}

/**
 * 注入 Trace Context 到 HTTP Headers
 * 
 * 用于跨服务调用时传递追踪信息
 */
export function injectTraceContext(headers: Record<string, string>): Record<string, string> {
  const span = trace.getActiveSpan();
  if (!span) {
    return headers;
  }

  const spanContext = span.spanContext();
  
  // W3C Trace Context 格式
  headers['traceparent'] = `00-${spanContext.traceId}-${spanContext.spanId}-01`;

  return headers;
}

/**
 * 追踪装饰器（用于 NestJS）
 * 
 * 使用方式：
 * ```typescript
 * @Trace('createPost')
 * async createPost(input: CreatePostInput) {
 *   // 业务逻辑
 * }
 * ```
 */
export function Trace(spanName?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    const name = spanName || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      return withSpan(name, async (span) => {
        // 添加方法参数作为属性（仅在开发环境）
        if (process.env['NODE_ENV'] === 'development') {
          span.setAttribute('args', JSON.stringify(args));
        }
        return originalMethod.apply(this, args);
      });
    };

    return descriptor;
  };
}

/**
 * 追踪数据库查询
 */
export function traceDbQuery(
  operation: string,
  table: string,
  query: string,
): (span: Span) => void {
  return (span: Span) => {
    span.setAttribute('db.operation', operation);
    span.setAttribute('db.table', table);
    span.setAttribute('db.statement', query);
    span.setAttribute('db.system', 'postgresql');
  };
}

/**
 * 追踪缓存操作
 */
export function traceCacheOperation(
  operation: 'get' | 'set' | 'del',
  key: string,
  hit?: boolean,
): (span: Span) => void {
  return (span: Span) => {
    span.setAttribute('cache.operation', operation);
    span.setAttribute('cache.key', key);
    if (hit !== undefined) {
      span.setAttribute('cache.hit', hit);
    }
  };
}

/**
 * 追踪外部 API 调用
 */
export function traceExternalApi(
  service: string,
  endpoint: string,
  method: string,
): (span: Span) => void {
  return (span: Span) => {
    span.setAttribute('external.service', service);
    span.setAttribute('external.endpoint', endpoint);
    span.setAttribute('http.method', method);
  };
}
