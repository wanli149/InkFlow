import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { PrismaModule } from './prisma/prisma.module';
import { PostModule } from './post/post.module';
import { CategoryModule } from './category/category.module';
import { TagModule } from './tag/tag.module';
import { CommentModule } from './comment/comment.module';
import { PageModule } from './page/page.module';
import { SeriesModule } from './series/series.module';
import { ResourceModule } from './resource/resource.module';
import { MonetizationIntegrationModule } from './monetization/monetization-integration.module';

@Module({
  imports: [
    // GraphQL Federation 配置
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        federation: 2,
      },
      context: ({ req }: { req: any }) => {
        // 从 Gateway 传递的 headers 中提取用户信息
        const userId = req.headers['x-user-id'];
        const userRole = req.headers['x-user-role'];
        const userEmail = req.headers['x-user-email'];
        
        console.log('[Content Service] Received headers:', {
          'x-user-id': userId,
          'x-user-role': userRole,
          'x-user-email': userEmail,
        });
        
        // 构造用户对象
        const user = userId ? {
          id: userId,
          role: userRole,
          email: userEmail,
        } : null;
        
        console.log('[Content Service] Context user:', user);
        
        return {
          req: {
            ...req,
            user,
            userId, // 兼容旧代码
          },
        };
      },
      playground: process.env['NODE_ENV'] === 'development',
    }),
    
    // 核心模块
    PrismaModule,
    MonetizationIntegrationModule,
    PostModule,
    CategoryModule,
    TagModule,
    CommentModule,
    PageModule,
    SeriesModule,
    ResourceModule,
  ],
})
export class AppModule {}
