import { createPrismaService } from '@inkflow/shared-utils';
import { PrismaClient } from '../../node_modules/.prisma/auth-client';

export const PrismaService = createPrismaService(PrismaClient, 'AuthService');
export type PrismaService = InstanceType<typeof PrismaService>;
