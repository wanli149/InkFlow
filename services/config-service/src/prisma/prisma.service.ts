import { createPrismaService } from '@inkflow/shared-utils';
import { PrismaClient } from '../../node_modules/.prisma/config-client';

export const PrismaService = createPrismaService(PrismaClient, 'ConfigService');
export type PrismaService = InstanceType<typeof PrismaService>;
