# APM 和链路追踪集成指南

本文档说明如何为墨流 InkFlow 系统集成应用性能监控（APM）和分布式链路追踪。

## 概述

APM 和链路追踪帮助我们：
- 监控应用性能和健康状况
- 追踪跨服务的请求链路
- 快速定位性能瓶颈
- 分析错误和异常
- 优化数据库查询

## 推荐方案

### 方案 1: OpenTelemetry + Jaeger（开源）

**优势**:
- 完全开源，无成本
- 标准化的追踪协议
- 支持多种后端
- 社区活跃

**架构**:
```
Services → OpenTelemetry SDK → Jaeger Collector → Jaeger Storage → Jaeger UI
```

### 方案 2: Datadog（商业）

**优势**:
- 功能强大，开箱即用
- APM + 日志 + 指标一体化
- 优秀的可视化界面
- 智能告警

### 方案 3: New Relic（商业）

**优势**:
- 企业级 APM 解决方案
- 实时性能监控
- AI 驱动的异常检测
- 完善的文档和支持

## OpenTelemetry 集成（推荐）

### 1. 安装依赖

```bash
npm install --save @opentelemetry/api
npm install --save @opentelemetry/sdk-node
npm install --save @opentelemetry/auto-instrumentations-node
npm install --save @opentelemetry/exporter-jaeger
```

### 2. 创建追踪配置

创建 `packages/shared-utils/src/tracing/tracer.ts`:

```typescript
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

export function initTracing(serviceName: string) {
  const jaegerExporter = new JaegerExporter({
    endpoint: process.env['JAEGER_ENDPOINT'] || 'http://localhost:14268/api/traces',
  });

  const sdk = new NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
    }),
    traceExporter: jaegerExporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-fs': { enabled: false },
      }),
    ],
  });

  sdk.start();

  process.on('SIGTERM', () => {
    sdk.shutdown().then(
      () => console.log('Tracing terminated'),
      (err) => console.error('Error terminating tracing', err),
    );
  });

  return sdk;
}
```

### 3. 在服务中启用追踪

在每个服务的 `main.ts` 中添加：

```typescript
import { initTracing } from '@inkflow/shared-utils';

// 在应用启动前初始化追踪
if (process.env['ENABLE_TRACING'] === 'true') {
  initTracing('auth-service'); // 或其他服务名
}

async function bootstrap() {
  // ... 现有代码
}
```

### 4. 环境变量配置

在 `.env` 中添加：

```bash
# 启用追踪
ENABLE_TRACING=true

# Jaeger 配置
JAEGER_ENDPOINT=http://localhost:14268/api/traces
JAEGER_AGENT_HOST=localhost
JAEGER_AGENT_PORT=6831
```

### 5. Docker Compose 配置

在 `docker-compose.yml` 中添加 Jaeger：

```yaml
services:
  jaeger:
    image: jaegertracing/all-in-one:latest
    ports:
      - "5775:5775/udp"
      - "6831:6831/udp"
      - "6832:6832/udp"
      - "5778:5778"
      - "16686:16686"  # Jaeger UI
      - "14268:14268"  # Collector
      - "14250:14250"
      - "9411:9411"
    environment:
      - COLLECTOR_ZIPKIN_HOST_PORT=:9411
```

### 6. 访问 Jaeger UI

启动后访问: http://localhost:16686

## 自定义追踪

### 添加自定义 Span

```typescript
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('my-service');

async function myFunction() {
  const span = tracer.startSpan('myFunction');
  
  try {
    // 业务逻辑
    span.setAttribute('user.id', userId);
    span.addEvent('Processing started');
    
    // ... 执行操作
    
    span.setStatus({ code: SpanStatusCode.OK });
  } catch (error) {
    span.setStatus({ 
      code: SpanStatusCode.ERROR,
      message: error.message 
    });
    throw error;
  } finally {
    span.end();
  }
}
```

## Datadog 集成

### 1. 安装 Datadog Agent

```bash
npm install --save dd-trace
```

### 2. 初始化追踪

在 `main.ts` 最顶部添加：

```typescript
// 必须在其他导入之前
import tracer from 'dd-trace';

tracer.init({
  service: 'auth-service',
  env: process.env['NODE_ENV'],
  version: '1.0.0',
  logInjection: true,
  runtimeMetrics: true,
});

// 其他导入...
```

### 3. 环境变量

```bash
DD_AGENT_HOST=localhost
DD_TRACE_AGENT_PORT=8126
DD_SERVICE=inkflow-auth-service
DD_ENV=production
DD_VERSION=1.0.0
```

### 4. Docker Compose

```yaml
services:
  datadog-agent:
    image: datadog/agent:latest
    environment:
      - DD_API_KEY=${DD_API_KEY}
      - DD_SITE=datadoghq.com
      - DD_APM_ENABLED=true
      - DD_APM_NON_LOCAL_TRAFFIC=true
    ports:
      - "8126:8126"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
```

## 性能监控指标

### 关键指标

1. **请求吞吐量**: 每秒请求数（RPS）
2. **响应时间**: P50、P95、P99 延迟
3. **错误率**: 4xx、5xx 错误百分比
4. **数据库查询**: 查询时间、慢查询
5. **缓存命中率**: Redis 缓存效率
6. **服务依赖**: 外部服务调用延迟

### 告警规则

```yaml
# 示例告警规则
alerts:
  - name: HighErrorRate
    condition: error_rate > 5%
    duration: 5m
    severity: critical
    
  - name: SlowResponse
    condition: p95_latency > 1000ms
    duration: 5m
    severity: warning
    
  - name: DatabaseSlowQuery
    condition: db_query_time > 500ms
    duration: 1m
    severity: warning
```

## 生产环境最佳实践

### 1. 采样策略

不要追踪所有请求，使用采样：

```typescript
// 10% 采样率
const sdk = new NodeSDK({
  sampler: new TraceIdRatioBasedSampler(0.1),
  // ...
});
```

### 2. 性能影响

- OpenTelemetry 开销: < 5% CPU
- 建议在生产环境启用
- 使用异步导出器减少延迟

### 3. 数据保留

- Jaeger: 配置存储后端（Elasticsearch、Cassandra）
- 建议保留 7-30 天的追踪数据
- 定期清理旧数据

### 4. 安全考虑

- 不要在 Span 中记录敏感信息（密码、Token）
- 使用 TLS 加密追踪数据传输
- 限制 Jaeger UI 访问权限

## 故障排查

### 追踪数据未显示

1. 检查 Jaeger 是否运行: `docker ps | grep jaeger`
2. 检查环境变量: `ENABLE_TRACING=true`
3. 查看服务日志是否有错误
4. 验证网络连接: `curl http://localhost:14268/api/traces`

### 性能下降

1. 降低采样率
2. 使用批量导出器
3. 检查 Jaeger 存储性能
4. 考虑使用专用追踪服务器

## 相关文档

- [OpenTelemetry 官方文档](https://opentelemetry.io/docs/)
- [Jaeger 文档](https://www.jaegertracing.io/docs/)
- [Datadog APM](https://docs.datadoghq.com/tracing/)
- [系统架构文档](./ARCHITECTURE.md)
- [性能优化文档](./DATABASE_PERFORMANCE_OPTIMIZATION.md)

## 下一步

1. 在开发环境测试 Jaeger 集成
2. 添加自定义 Span 到关键业务逻辑
3. 配置告警规则
4. 在生产环境部署（使用适当的采样率）
5. 定期审查性能指标和追踪数据
