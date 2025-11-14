import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MonitoringService } from './monitoring.service';
import { MonitoringResolver } from './monitoring.resolver';

@Module({
  imports: [HttpModule],
  providers: [MonitoringService, MonitoringResolver],
  exports: [MonitoringService],
})
export class MonitoringModule {}
