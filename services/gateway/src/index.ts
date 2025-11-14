import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloGateway, IntrospectAndCompose } from '@apollo/gateway';
import cors from 'cors';
import { json } from 'body-parser';
import Redis from 'ioredis';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/error-handler';
import { rateLimitMiddleware } from './middleware/rate-limit';
import {
  securityHeadersMiddleware,
  requestSizeLimitMiddleware,
  auditLogMiddleware,
  queryComplexityMiddleware,
} from './middleware/security';
import { config } from './config';
import { GraphQLContext } from '@inkflow/shared-types';
import { createAuthPlugin } from './plugins/auth-plugin';
import { createCachePlugin } from './plugins/cache-plugin';
import { logger } from './utils/logger';

async function startServer(): Promise<void> {
  const app = express();

  // 初始化 Redis 客户端
  const redisPassword = process.env['REDIS_PASSWORD'];
  const redisConfig: any = {
    host: process.env['REDIS_HOST'] || 'localhost',
    port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
    db: parseInt(process.env['REDIS_DB'] || '0', 10),
    retryStrategy: (times: number) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  };
  
  if (redisPassword) {
    redisConfig.password = redisPassword;
  }
  
  const redis = new Redis(redisConfig);

  redis.on('connect', () => {
    logger.info('🔗 Gateway: Redis connected for caching');
  });

  redis.on('error', (err) => {
    logger.error('❌ Gateway: Redis error:', err);
  });

  // 安全头部中间件
  app.use(securityHeadersMiddleware);

  // 请求大小限制
  app.use(requestSizeLimitMiddleware);

  // CORS 配置
  const corsOptions = {
    origin: config.cors.origin,
    credentials: true,
  };
  app.use(cors(corsOptions));

  // 全局请求频率限制
  app.use(rateLimitMiddleware);

  // 操作审计日志
  app.use(auditLogMiddleware);

  // JSON body parser - 必须在需要解析 body 的路由之前
  app.use(json());

  // 健康检查端点
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 监控路由
  const monitoringRoutes = require('./routes/monitoring.routes').default;
  app.use('/monitoring', monitoringRoutes);

  // 备份路由
  const backupRoutes = require('./routes/backup.routes').default;
  app.use('/backup', backupRoutes); 

  // 缓存清除端点（仅限管理员）
  app.post('/cache/invalidate', async (req, res) => {
    try {
      const { pattern } = req.body;
      if (!pattern) {
        return res.status(400).json({ error: 'Pattern is required' });
      }

      const keys = await redis.keys(`gql:cache:*${pattern}*`);
      if (keys.length > 0) {
        await redis.del(...keys);
      }

      return res.json({ success: true, invalidated: keys.length });
    } catch (error) {
      logger.error('Cache invalidation error:', error);
      return res.status(500).json({ error: 'Failed to invalidate cache' });
    }
  });

  // 创建 Apollo Gateway
  const gateway = new ApolloGateway({
    supergraphSdl: new IntrospectAndCompose({
      subgraphs: config.subgraphs,
    }),
    buildService({ url }) {
      return new (require('@apollo/gateway').RemoteGraphQLDataSource)({
        url,
        willSendRequest({ request, context }: any) {
          // 传递用户信息到子服务
          if (context.user) {
            request.http.headers.set('x-user-id', context.user.id);
            request.http.headers.set('x-user-role', context.user.role);
            request.http.headers.set('x-user-email', context.user.email);
            console.log('[Gateway] Sending user headers to subgraph:', {
              url,
              userId: context.user.id,
              role: context.user.role,
              email: context.user.email,
            });
          } else {
            console.warn('[Gateway] No user in context for request to:', url);
          }
        },
      });
    },
  });

  // 创建 Apollo Server with caching
  const enableCache = process.env['ENABLE_GRAPHQL_CACHE'] !== 'false';
  const server = new ApolloServer<GraphQLContext>({
    gateway,
    introspection: config.apollo.introspection,
    plugins: [
      createAuthPlugin(),
      createCachePlugin({
        redis,
        defaultTTL: 300,
        enableCache,
      }),
    ],
  });

  await server.start();

  // GraphQL 端点
  app.use(
    '/graphql',
    json(),
    queryComplexityMiddleware,
    authMiddleware,
    expressMiddleware(server, {
      context: async ({ req }: { req: any }): Promise<GraphQLContext> => {
        // 从请求中获取用户信息（由 authMiddleware 注入）
        const user = req.user;
        const permissions = req.permissions || [];

        console.log('[Gateway] Creating GraphQL context:', {
          hasUser: !!user,
          userId: user?.id,
          userRole: user?.role,
          userEmail: user?.email,
          isAuthenticated: !!user,
        });

        const context: GraphQLContext = {
          permissions,
          isAuthenticated: !!user,
        };

        if (user) {
          context.user = user;
        }

        return context;
      },
    })
  );

  // 错误处理
  app.use(errorHandler);

  // 启动服务器
  const port = config.port;
  app.listen(port, () => {
    logger.info(`🚀 GraphQL Gateway ready at http://localhost:${port}/graphql`);
    logger.info(`📊 Health check at http://localhost:${port}/health`);
    logger.info(`🔍 Introspection: ${config.apollo.introspection ? 'enabled' : 'disabled'}`);
    logger.info(`🌐 CORS origins: ${config.cors.origin.join(', ')}`);
    logger.info(`🔒 Rate limit: ${config.rateLimit.maxRequests} requests per ${config.rateLimit.windowMs / 1000}s`);
    logger.info(`💾 GraphQL Cache: ${enableCache ? 'enabled' : 'disabled'}`);
  });
}

// 启动服务器
startServer().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
 
