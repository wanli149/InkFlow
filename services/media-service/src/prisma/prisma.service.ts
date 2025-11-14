import { createPrismaService } from '@inkflow/shared-utils';
import { PrismaClient } from '../../node_modules/.prisma/media-client';

export const PrismaService = createPrismaService(PrismaClient, 'MediaService');
export type PrismaService = InstanceType<typeof PrismaService>;
