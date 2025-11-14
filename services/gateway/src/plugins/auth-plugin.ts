import { ApolloServerPlugin, GraphQLRequestContext } from '@apollo/server';
import { GraphQLContext } from '@inkflow/shared-types';
import { requiresAuthentication } from '../config/public-operations';
import { logger } from '../utils/logger';

/**
 * Apollo Server 认证插件
 * 在 GraphQL 操作执行前检查认证状态
 */
export function createAuthPlugin(): ApolloServerPlugin<GraphQLContext> {
  return {
    async requestDidStart() {
      return {
        async didResolveOperation(
          requestContext: GraphQLRequestContext<GraphQLContext>
        ) {
          const { operation, contextValue } = requestContext;
          
          if (!operation) {
            return;
          }

          const operationName = operation.name?.value;

          // 记录操作日志
          logger.debug('GraphQL Operation', {
            operationName,
            operationType: operation.operation,
            isAuthenticated: contextValue.isAuthenticated,
            userId: contextValue.user?.id,
          });

          // 检查是否需要认证
          if (requiresAuthentication(operationName)) {
            if (!contextValue.isAuthenticated) {
              throw new Error('此操作需要登录');
            }
          }
        },

        async willSendResponse(
          requestContext: GraphQLRequestContext<GraphQLContext>
        ) {
          const { errors, contextValue } = requestContext;

          // 记录错误
          if (errors && errors.length > 0) {
            logger.error('GraphQL Errors', {
              errors: errors.map((err: Error) => ({
                message: err.message,
                path: (err as any).path,
                extensions: (err as any).extensions,
              })),
              userId: contextValue.user?.id,
            });
          }
        },
      };
    },
  };
}