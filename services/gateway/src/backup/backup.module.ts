import { Module } from '@nestjs/common';
import { BackupService } from './backup.service';
import { BackupResolver } from './backup.resolver';

@Module({
  providers: [BackupService, BackupResolver],
  exports: [BackupService],
})
export class BackupModule {}
