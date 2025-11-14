import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import * as archiver from 'archiver';

const execAsync = promisify(exec);

export interface BackupResult {
  success: boolean;
  filename: string;
  size: number;
  duration: number;
  error?: string;
}

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);
  private readonly backupDir: string;
  private readonly databases: Map<string, string> = new Map();

  constructor() {
    this.backupDir = process.env['BACKUP_DIR'] || path.join(process.cwd(), 'backups');
    this.ensureBackupDirectory();
    this.configureDatabases();
  }

  /**
   * 确保备份目录存在
   */
  private ensureBackupDirectory(): void {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
      this.logger.log(`创建备份目录: ${this.backupDir}`);
    }
  }

  /**
   * 配置数据库连接信息
   */
  private configureDatabases(): void {
    this.databases.set('auth', process.env['AUTH_DATABASE_URL'] || '');
    this.databases.set('content', process.env['CONTENT_DATABASE_URL'] || '');
    this.databases.set('config', process.env['CONFIG_DATABASE_URL'] || '');
    this.databases.set('media', process.env['MEDIA_DATABASE_URL'] || '');
    this.databases.set('monetization', process.env['MONETIZATION_DATABASE_URL'] || '');
  }

  /**
   * 定时备份（每天凌晨 3 点）
   */
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async scheduledBackup(): Promise<void> {
    this.logger.log('🗄️ 开始执行定时备份...');
    
    try {
      const result = await this.backupAll();
      
      if (result.success) {
        this.logger.log(`✅ 备份完成: ${result.filename} (${this.formatBytes(result.size)})`);
      } else {
        this.logger.error(`❌ 备份失败: ${result.error}`);
      }

      // 清理旧备份
      await this.cleanOldBackups(7); // 保留 7 天
    } catch (error) {
      this.logger.error(`备份过程出错: ${error.message}`);
    }
  }

  /**
   * 备份所有数据库
   */
  async backupAll(): Promise<BackupResult> {
    const startTime = Date.now();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `backup-all-${timestamp}.tar.gz`;
    const backupPath = path.join(this.backupDir, backupFilename);

    try {
      // 创建临时目录
      const tempDir = path.join(this.backupDir, `temp-${timestamp}`);
      fs.mkdirSync(tempDir, { recursive: true });

      // 备份每个数据库
      for (const [dbName, dbUrl] of this.databases.entries()) {
        if (!dbUrl) continue;

        this.logger.log(`备份数据库: ${dbName}`);
        await this.backupDatabase(dbName, dbUrl, tempDir);
      }

      // 压缩备份文件
      await this.compressDirectory(tempDir, backupPath);

      // 删除临时目录
      fs.rmSync(tempDir, { recursive: true, force: true });

      // 获取文件大小
      const stats = fs.statSync(backupPath);
      const duration = Date.now() - startTime;

      return {
        success: true,
        filename: backupFilename,
        size: stats.size,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      
      return {
        success: false,
        filename: backupFilename,
        size: 0,
        duration,
        error: error.message,
      };
    }
  }

  /**
   * 备份单个数据库
   */
  private async backupDatabase(
    dbName: string,
    dbUrl: string,
    outputDir: string,
  ): Promise<void> {
    // 解析数据库 URL
    const url = new URL(dbUrl);
    const host = url.hostname;
    const port = url.port || '5432';
    const database = url.pathname.slice(1);
    const username = url.username;
    const password = url.password;

    const outputFile = path.join(outputDir, `${dbName}.sql`);

    // 使用 pg_dump 备份 PostgreSQL 数据库
    const command = `PGPASSWORD="${password}" pg_dump -h ${host} -p ${port} -U ${username} -d ${database} -f "${outputFile}"`;

    try {
      await execAsync(command);
      this.logger.log(`✅ ${dbName} 数据库备份完成`);
    } catch (error) {
      this.logger.error(`❌ ${dbName} 数据库备份失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 压缩目录
   */
  private async compressDirectory(sourceDir: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('tar', {
        gzip: true,
        gzipOptions: { level: 9 },
      });

      output.on('close', () => {
        this.logger.log(`压缩完成: ${archive.pointer()} bytes`);
        resolve();
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.pipe(output);
      archive.directory(sourceDir, false);
      archive.finalize();
    });
  }

  /**
   * 恢复备份
   */
  async restore(backupFilename: string): Promise<boolean> {
    const backupPath = path.join(this.backupDir, backupFilename);

    if (!fs.existsSync(backupPath)) {
      throw new Error(`备份文件不存在: ${backupFilename}`);
    }

    this.logger.log(`开始恢复备份: ${backupFilename}`);

    try {
      // 解压备份文件
      const tempDir = path.join(this.backupDir, `restore-${Date.now()}`);
      fs.mkdirSync(tempDir, { recursive: true });

      await this.extractArchive(backupPath, tempDir);

      // 恢复每个数据库
      const sqlFiles = fs.readdirSync(tempDir).filter(f => f.endsWith('.sql'));

      for (const sqlFile of sqlFiles) {
        const dbName = path.basename(sqlFile, '.sql');
        const dbUrl = this.databases.get(dbName);

        if (!dbUrl) {
          this.logger.warn(`跳过未知数据库: ${dbName}`);
          continue;
        }

        this.logger.log(`恢复数据库: ${dbName}`);
        await this.restoreDatabase(dbName, dbUrl, path.join(tempDir, sqlFile));
      }

      // 删除临时目录
      fs.rmSync(tempDir, { recursive: true, force: true });

      this.logger.log('✅ 备份恢复完成');
      return true;
    } catch (error) {
      this.logger.error(`❌ 备份恢复失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 解压归档文件
   */
  private async extractArchive(archivePath: string, outputDir: string): Promise<void> {
    const command = `tar -xzf "${archivePath}" -C "${outputDir}"`;
    await execAsync(command);
  }

  /**
   * 恢复单个数据库
   */
  private async restoreDatabase(
    dbName: string,
    dbUrl: string,
    sqlFile: string,
  ): Promise<void> {
    const url = new URL(dbUrl);
    const host = url.hostname;
    const port = url.port || '5432';
    const database = url.pathname.slice(1);
    const username = url.username;
    const password = url.password;

    const command = `PGPASSWORD="${password}" psql -h ${host} -p ${port} -U ${username} -d ${database} -f "${sqlFile}"`;

    try {
      await execAsync(command);
      this.logger.log(`✅ ${dbName} 数据库恢复完成`);
    } catch (error) {
      this.logger.error(`❌ ${dbName} 数据库恢复失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 列出所有备份文件
   */
  listBackups(): Array<{ filename: string; size: number; date: Date }> {
    const files = fs.readdirSync(this.backupDir);
    
    return files
      .filter(f => f.startsWith('backup-') && f.endsWith('.tar.gz'))
      .map(filename => {
        const filepath = path.join(this.backupDir, filename);
        const stats = fs.statSync(filepath);
        
        return {
          filename,
          size: stats.size,
          date: stats.mtime,
        };
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  /**
   * 清理旧备份
   */
  async cleanOldBackups(daysToKeep: number = 7): Promise<void> {
    try {
      const backups = this.listBackups();
      const now = Date.now();
      const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

      let deletedCount = 0;

      for (const backup of backups) {
        const age = now - backup.date.getTime();

        if (age > maxAge) {
          const filepath = path.join(this.backupDir, backup.filename);
          fs.unlinkSync(filepath);
          deletedCount++;
          this.logger.log(`删除旧备份: ${backup.filename}`);
        }
      }

      if (deletedCount > 0) {
        this.logger.log(`✅ 清理了 ${deletedCount} 个旧备份文件`);
      }
    } catch (error) {
      this.logger.error(`清理备份文件失败: ${error.message}`);
    }
  }

  /**
   * 格式化字节数
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
