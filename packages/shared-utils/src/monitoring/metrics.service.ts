import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Gauge, register } from 'prom-client';

/**
 * Prometheus 指标收集服务
 * 
 * 功能：
 * 1. 统一管理所有微服务的 Prometheus 指标
 * 2. 提供业务指标收集方法
 * 3. 自动收集系统指标
 * 
 * 使用方式：
 * ```typescript
 * constructor(private readonly metrics: MetricsService) {}
 * 
 * async someMethod() {
 *   const end = this.metrics.httpRequestDuration.startTimer();
 *   try {
 *     // 业务逻辑
 *     this.metrics.httpRequestsTotal.inc({ method: 'GET', status: 200 });
 *   } finally {
 *     end({ method: 'GET', status: 200 });
 *   }
 * }
 * ```
 */
@Injectable()
export class MetricsService {
  // HTTP 请求指标
  public readonly httpRequestsTotal: Counter<string>;
  public readonly httpRequestDuration: Histogram<string>;
  public readonly httpRequestSize: Histogram<string>;
  public readonly httpResponseSize: Histogram<string>;

  // GraphQL 指标
  public readonly graphqlQueriesTotal: Counter<string>;
  public readonly graphqlQueryDuration: Histogram<string>;
  public readonly graphqlQueryComplexity: Histogram<string>;
  public readonly graphqlErrors: Counter<string>;

  // 数据库指标
  public readonly dbQueriesTotal: Counter<string>;
  public readonly dbQueryDuration: Histogram<string>;
  public readonly dbConnectionsActive: Gauge<string>;
  public readonly dbConnectionsIdle: Gauge<string>;

  // 缓存指标
  public readonly cacheHits: Counter<string>;
  public readonly cacheMisses: Counter<string>;
  public readonly cacheOperationDuration: Histogram<string>;

  // 业务指标
  public readonly userRegistrations: Counter<string>;
  public readonly userLogins: Counter<string>;
  public readonly postViews: Counter<string>;
  public readonly postCreations: Counter<string>;
  public readonly paywallViews: Counter<string>;
  public readonly subscriptionsCreated: Counter<string>;
  public readonly subscriptionRevenue: Counter<string>;
  public readonly paymentTransactions: Counter<string>;
  public readonly searchQueries: Counter<string>;

  // 系统指标
  public readonly activeUsers: Gauge<string>;
  public readonly activeSubscriptions: Gauge<string>;

  constructor() {
    // 初始化 HTTP 指标
    this.httpRequestsTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'path', 'status', 'service'],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'path', 'status', 'service'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
    });

    this.httpRequestSize = new Histogram({
      name: 'http_request_size_bytes',
      help: 'HTTP request size in bytes',
      labelNames: ['method', 'path', 'service'],
      buckets: [100, 1000, 10000, 100000, 1000000],
    });

    this.httpResponseSize = new Histogram({
      name: 'http_response_size_bytes',
      help: 'HTTP response size in bytes',
      labelNames: ['method', 'path', 'service'],
      buckets: [100, 1000, 10000, 100000, 1000000],
    });

    // 初始化 GraphQL 指标
    this.graphqlQueriesTotal = new Counter({
      name: 'graphql_queries_total',
      help: 'Total number of GraphQL queries',
      labelNames: ['operation', 'type', 'service'],
    });

    this.graphqlQueryDuration = new Histogram({
      name: 'graphql_query_duration_seconds',
      help: 'GraphQL query duration in seconds',
      labelNames: ['operation', 'type', 'service'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
    });

    this.graphqlQueryComplexity = new Histogram({
      name: 'graphql_query_complexity',
      help: 'GraphQL query complexity score',
      labelNames: ['operation', 'service'],
      buckets: [10, 50, 100, 500, 1000, 5000],
    });

    this.graphqlErrors = new Counter({
      name: 'graphql_errors_total',
      help: 'Total number of GraphQL errors',
      labelNames: ['operation', 'error_code', 'service'],
    });

    // 初始化数据库指标
    this.dbQueriesTotal = new Counter({
      name: 'db_queries_total',
      help: 'Total number of database queries',
      labelNames: ['operation', 'table', 'service'],
    });

    this.dbQueryDuration = new Histogram({
      name: 'db_query_duration_seconds',
      help: 'Database query duration in seconds',
      labelNames: ['operation', 'table', 'service'],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
    });

    this.dbConnectionsActive = new Gauge({
      name: 'db_connections_active',
      help: 'Number of active database connections',
      labelNames: ['service'],
    });

    this.dbConnectionsIdle = new Gauge({
      name: 'db_connections_idle',
      help: 'Number of idle database connections',
      labelNames: ['service'],
    });

    // 初始化缓存指标
    this.cacheHits = new Counter({
      name: 'cache_hits_total',
      help: 'Total number of cache hits',
      labelNames: ['cache_type', 'key_pattern', 'service'],
    });

    this.cacheMisses = new Counter({
      name: 'cache_misses_total',
      help: 'Total number of cache misses',
      labelNames: ['cache_type', 'key_pattern', 'service'],
    });

    this.cacheOperationDuration = new Histogram({
      name: 'cache_operation_duration_seconds',
      help: 'Cache operation duration in seconds',
      labelNames: ['operation', 'cache_type', 'service'],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1],
    });

    // 初始化业务指标
    this.userRegistrations = new Counter({
      name: 'user_registrations_total',
      help: 'Total number of user registrations',
      labelNames: ['source'],
    });

    this.userLogins = new Counter({
      name: 'user_logins_total',
      help: 'Total number of user logins',
      labelNames: ['method', 'success'],
    });

    this.postViews = new Counter({
      name: 'post_views_total',
      help: 'Total number of post views',
      labelNames: ['post_id', 'access_level'],
    });

    this.postCreations = new Counter({
      name: 'posts_created_total',
      help: 'Total number of posts created',
      labelNames: ['author_id', 'access_level'],
    });

    this.paywallViews = new Counter({
      name: 'paywall_views_total',
      help: 'Total number of paywall views',
      labelNames: ['required_tier', 'user_tier'],
    });

    this.subscriptionsCreated = new Counter({
      name: 'subscriptions_created_total',
      help: 'Total number of subscriptions created',
      labelNames: ['tier', 'payment_method'],
    });

    this.subscriptionRevenue = new Counter({
      name: 'subscription_revenue_total',
      help: 'Total subscription revenue',
      labelNames: ['tier', 'currency'],
    });

    this.paymentTransactions = new Counter({
      name: 'payment_transactions_total',
      help: 'Total number of payment transactions',
      labelNames: ['method', 'status'],
    });

    this.searchQueries = new Counter({
      name: 'search_queries_total',
      help: 'Total number of search queries',
      labelNames: ['query_type'],
    });

    // 初始化系统指标
    this.activeUsers = new Gauge({
      name: 'active_users',
      help: 'Number of active users',
      labelNames: ['time_window'],
    });

    this.activeSubscriptions = new Gauge({
      name: 'active_subscriptions',
      help: 'Number of active subscriptions',
      labelNames: ['tier'],
    });
  }

  /**
   * 获取所有指标（用于 /metrics 端点）
   */
  async getMetrics(): Promise<string> {
    return register.metrics();
  }

  /**
   * 清除所有指标（用于测试）
   */
  clearMetrics(): void {
    register.clear();
  }

  /**
   * 记录 HTTP 请求
   */
  recordHttpRequest(
    method: string,
    path: string,
    status: number,
    duration: number,
    service: string,
  ): void {
    this.httpRequestsTotal.inc({ method, path, status: status.toString(), service });
    this.httpRequestDuration.observe({ method, path, status: status.toString(), service }, duration);
  }

  /**
   * 记录 GraphQL 查询
   */
  recordGraphQLQuery(
    operation: string,
    type: 'query' | 'mutation',
    duration: number,
    complexity: number,
    service: string,
  ): void {
    this.graphqlQueriesTotal.inc({ operation, type, service });
    this.graphqlQueryDuration.observe({ operation, type, service }, duration);
    this.graphqlQueryComplexity.observe({ operation, service }, complexity);
  }

  /**
   * 记录数据库查询
   */
  recordDatabaseQuery(
    operation: string,
    table: string,
    duration: number,
    service: string,
  ): void {
    this.dbQueriesTotal.inc({ operation, table, service });
    this.dbQueryDuration.observe({ operation, table, service }, duration);
  }

  /**
   * 记录缓存操作
   */
  recordCacheOperation(
    hit: boolean,
    cacheType: string,
    keyPattern: string,
    duration: number,
    service: string,
  ): void {
    if (hit) {
      this.cacheHits.inc({ cache_type: cacheType, key_pattern: keyPattern, service });
    } else {
      this.cacheMisses.inc({ cache_type: cacheType, key_pattern: keyPattern, service });
    }
    this.cacheOperationDuration.observe(
      { operation: hit ? 'hit' : 'miss', cache_type: cacheType, service },
      duration,
    );
  }
}
