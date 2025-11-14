import { createPrismaService, createCacheSyncMiddleware } from '@inkflow/shared-utils';
import { PrismaClient } from '../../node_modules/.prisma/content-client';

// 创建 Prisma Service
export const PrismaService = createPrismaService(PrismaClient, 'ContentService');
export type PrismaService = InstanceType<typeof PrismaService>;

// 扩展 PrismaService 以添加缓存同步中间件
export class ExtendedPrismaService extends PrismaService {
  constructor() {
    super();
    // 添加缓存同步中间件
    this.$use(createCacheSyncMiddleware());
  }
}

// 导出扩展的服务
export { ExtendedPrismaService as PrismaServiceWithCacheSync };
