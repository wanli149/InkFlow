import { Module } from '@nestjs/common';
import { FriendLinkService } from './friend-link.service';
import { FriendLinkResolver } from './friend-link.resolver';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [FriendLinkService, FriendLinkResolver],
  exports: [FriendLinkService],
})
export class FriendLinkModule {}
