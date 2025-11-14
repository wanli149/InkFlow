import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './storage/storage.module';
import { MediaModule } from './media/media.module';

@Module({
  imports: [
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
          req,
          user,
        };
      },
      playground: process.env['NODE_ENV'] === 'development',
    }),
    PrismaModule,
    StorageModule,
    MediaModule,
  ],
})
export class AppModule {}
