import { Module } from '@nestjs/common';
import { PointsResolver } from './points.resolver';
import { PointsService } from './points.service';
import { PointsController } from './points.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PointsController],
  providers: [PointsResolver, PointsService],
  exports: [PointsService],
})
export class PointsModule {}
