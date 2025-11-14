import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { SharedEmailModule } from '@inkflow/shared-utils';
import { PrismaModule } from './prisma/prisma.module';
import { OrderModule } from './order/order.module';
import { PaymentModule } from './payment/payment.module';
import { DonationModule } from './donation/donation.module';
import { PointsModule } from './points/points.module';
import GraphQLJSON from 'graphql-type-json';

@Module({
  imports: [
    // GraphQL Federation 配置
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        federation: 2,
      },
      context: ({ req }: any) => {
        // 从 Gateway 传递的 headers 中提取用户信息
        const userId = req.headers['x-user-id'];
        const userRole = req.headers['x-user-role'];
        const userEmail = req.headers['x-user-email'];
        
        const user = userId ? {
          id: userId,
          role: userRole,
          email: userEmail,
        } : null;
        
        return {
          req: {
            ...req,
            user,
            userId, // 直接在req上也添加userId，确保兼容性
          },
          user, // 同时放在 context 顶层
        };
      },
      playground: process.env['NODE_ENV'] === 'development',
      resolvers: { JSON: GraphQLJSON },
    }),
    
    // 核心模块
    PrismaModule,
    SharedEmailModule,
    OrderModule,
    PaymentModule,
    DonationModule,
    PointsModule,
  ],
})
export class AppModule {}
