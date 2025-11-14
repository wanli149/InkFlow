import { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';
import { GraphQLContext } from '@inkflow/shared-types';
import Redis from 'ioredis';
import crypto from 'crypto';

export interface CachePluginConfig {
  redis: Redis;
  defaultTTL?: number;
  enableCache?: boolean;
}

/**
 * Apollo Server plugin for caching GraphQL responses
 */
export function createCachePlugin(config: CachePluginConfig): ApolloServerPlugin<GraphQLContext> {
  const { redis, defaultTTL = 300, enableCache = true } = config;

  // Operations that should be cached (read-only queries)
  const cacheableOperations = new Set([
    'themeSettings',
    'posts',
    'post',
    'categories',
    'category',
    'tags',
    'tag',
    'adSlot',
    'membershipTiers',
  ]);

  return {
    async requestDidStart(): Promise<GraphQLRequestListener<GraphQLContext>> {
      let cacheKey: string | null = null;
      let operationName: string | null = null;

      return {
        async didResolveOperation(requestContext) {
          if (!enableCache) return;

          const { request, contextValue } = requestContext;
          operationName = request.operationName || null;

          // Only cache queries, not mutations
          if (request.query?.includes('mutation')) {
            return;
          }

          // Check if operation is cacheable
          const isCacheable = operationName && cacheableOperations.has(operationName);
          if (!isCacheable) {
            return;
          }

          // Generate cache key based on query, variables, and user context
          const keyData = {
            query: request.query,
            variables: request.variables,
            userId: contextValue.user?.id || 'anonymous',
            permissions: contextValue.permissions,
          };

          cacheKey = generateCacheKey(keyData);

          // Try to get cached response
          try {
            const cached = await redis.get(cacheKey);
            if (cached) {
              const cachedData = JSON.parse(cached);
              
              // Return cached response by modifying the response object
              const headers = new Map<string, string>();
              headers.set('X-Cache', 'HIT');
              headers.set('X-Cache-Key', cacheKey);
              
              // Use Object.assign to modify the readonly response
              Object.assign(requestContext, {
                response: {
                  body: {
                    kind: 'single',
                    singleResult: {
                      data: cachedData.data,
                      errors: cachedData.errors,
                    },
                  },
                  http: {
                    headers: headers as any,
                  },
                },
              });
            }
          } catch (error) {
            console.error('Cache read error:', error);
          }
        },

        async willSendResponse(requestContext) {
          if (!enableCache || !cacheKey || !operationName) return;

          const { response } = requestContext;

          // Only cache successful responses
          if (response.body.kind === 'single' && response.body.singleResult.data && !response.body.singleResult.errors) {
            try {
              const ttl = getTTLForOperation(operationName);
              const cacheData = {
                data: response.body.singleResult.data,
                errors: response.body.singleResult.errors,
                timestamp: Date.now(),
              };

              await redis.setex(cacheKey, ttl, JSON.stringify(cacheData));

              // Add cache headers
              const headers = response.http?.headers || new Map<string, string>();
              headers.set('X-Cache', 'MISS');
              headers.set('X-Cache-TTL', ttl.toString());
              
              if (!response.http) {
                response.http = { headers: headers as any };
              } else {
                response.http.headers = headers as any;
              }
            } catch (error) {
              console.error('Cache write error:', error);
            }
          }
        },
      };
    },
  };
}

/**
 * Generate cache key from request data
 */
function generateCacheKey(data: any): string {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(data));
  return `gql:cache:${hash.digest('hex')}`;
}

/**
 * Get TTL for specific operation
 */
function getTTLForOperation(operationName: string): number {
  const ttlMap: Record<string, number> = {
    themeSettings: 3600, // 1 hour
    posts: 300, // 5 minutes
    post: 1800, // 30 minutes
    categories: 1800, // 30 minutes
    category: 1800, // 30 minutes
    tags: 1800, // 30 minutes
    tag: 1800, // 30 minutes
    adSlot: 300, // 5 minutes
    membershipTiers: 3600, // 1 hour
  };

  return ttlMap[operationName] || 300; // Default 5 minutes
}

/**
 * Invalidate cache by pattern
 */
export async function invalidateCachePattern(redis: Redis, pattern: string): Promise<number> {
  const keys = await redis.keys(`gql:cache:*${pattern}*`);
  if (keys.length === 0) {
    return 0;
  }
  return await redis.del(...keys);
}
