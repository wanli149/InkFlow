import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';

/**
 * 基础 Prisma 服务工厂
 * 用于创建统一的 Prisma 服务实例
 * 
 * 连接池配置说明：
 * Prisma 的连接池通过 DATABASE_URL 配置，格式如下：
 * postgresql://user:password@host:port/database?connection_limit=10&pool_timeout=20
 * 
 * 推荐配置：
 * - connection_limit: 10-20 (根据服务负载调整)
 * - pool_timeout: 20 (秒)
 * - connect_timeout: 10 (秒)
 */
export function createPrismaService<T extends { $connect: () => Promise<void>; $disconnect: () => Promise<void> }>(
  PrismaClientClass: new () => T,
  serviceName: string,
) {
  @Injectable()
  class PrismaService extends (PrismaClientClass as any) implements OnModuleInit, OnModuleDestroy {
    public readonly logger = new Logger(`${serviceName}:PrismaService`);

    async onModuleInit() {
      try {
        await this['$connect']();
        this.logger.log('✅ Database connected');
        this.logConnectionPoolInfo();
      } catch (error) {
        this.logger.error('❌ Database connection failed:', error);
        throw error;
      }
    }

    async onModuleDestroy() {
      try {
        await this['$disconnect']();
        this.logger.log('👋 Database disconnected');
      } catch (error) {
        this.logger.error('❌ Database disconnection failed:', error);
      }
    }

    /**
     * 记录连接池信息
     */
    public logConnectionPoolInfo() {
      const databaseUrl = process.env[`${serviceName.toUpperCase().replace('SERVICE', '')}_DATABASE_URL`];
      if (databaseUrl) {
        const url = new URL(databaseUrl);
        const connectionLimit = url.searchParams.get('connection_limit') || '默认';
        const poolTimeout = url.searchParams.get('pool_timeout') || '默认';
        
        this.logger.log(`📊 Connection pool - Limit: ${connectionLimit}, Timeout: ${poolTimeout}s`);
      }
    }
  }

  return PrismaService;
}
