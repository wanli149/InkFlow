import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { BackupService } from './backup.service';

@Resolver()
export class BackupResolver {
  constructor(private readonly backupService: BackupService) {}

  @Query(() => String, { description: '列出所有备份文件' })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles('ADMIN')
  async listBackups(): Promise<string> {
    const backups = this.backupService.listBackups();
    return JSON.stringify(backups, null, 2);
  }

  @Mutation(() => String, { description: '立即执行备份' })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles('ADMIN')
  async createBackup(): Promise<string> {
    const result = await this.backupService.backupAll();
    return JSON.stringify(result, null, 2);
  }

  @Mutation(() => Boolean, { description: '恢复备份' })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles('ADMIN')
  async restoreBackup(
    @Args('filename') filename: string,
  ): Promise<boolean> {
    return this.backupService.restore(filename);
  }
}
