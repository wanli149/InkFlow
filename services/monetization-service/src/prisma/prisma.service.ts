import { createPrismaService } from '@inkflow/shared-utils';
import { PrismaClient } from '../../node_modules/.prisma/monetization-client';

export const PrismaService = createPrismaService(PrismaClient, 'MonetizationService');
export type PrismaService = InstanceType<typeof PrismaService>;
