import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { ThemeModule } from './theme/theme.module';
import { AdModule } from './ad/ad.module';
import { SiteSettingsModule } from './site-settings/site-settings.module';
import { FriendLinkModule } from './friend-link/friend-link.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        federation: 2,
      },
      playground: process.env['GRAPHQL_PLAYGROUND'] === 'true',
      introspection: process.env['GRAPHQL_INTROSPECTION'] === 'true',
      context: ({ req }: any) => {
        // 从 Gateway 传递的 headers 中提取用户信息
        const userId = req.headers['x-user-id'];
        const userRole = req.headers['x-user-role'];
        const userEmail = req.headers['x-user-email'];
        
        // 构造用户对象
        const user = userId ? {
          id: userId,
          role: userRole,
          email: userEmail,
        } : null;
        
        return {
          req: {
            ...req,
            user,
            userId, // 兼容旧代码
          },
        };
      },
    }),
    PrismaModule,
    RedisModule,
    ThemeModule,
    AdModule,
    SiteSettingsModule,
    FriendLinkModule,
  ],
})
export class AppModule {}
