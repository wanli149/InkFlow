import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { SharedEmailModule } from '@inkflow/shared-utils';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { TwoFactorModule } from './two-factor/two-factor.module';
import { PointsModule } from './points/points.module';
import { SignInModule } from './sign-in/sign-in.module';
import { InviteModule } from './invite/invite.module';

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
          user, // 同时放在 context 顶层，供 AuthGuard 使用
        };
      },
      playground: process.env['NODE_ENV'] === 'development',
    }),
    
    // 核心模块
    PrismaModule,
    SharedEmailModule,
    AuthModule,
    UserModule,
    TwoFactorModule,
    
    // 积分和奖励系统
    PointsModule,
    SignInModule,
    InviteModule,
  ],
})
export class AppModule {}
