import { Module } from '@nestjs/common';
import { ResourceResolver } from './resource.resolver';
import { ResourceService } from './resource.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ResourceResolver, ResourceService],
  exports: [ResourceService],
})
export class ResourceModule {}
