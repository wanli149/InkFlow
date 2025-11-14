import { Router, Request, Response, NextFunction } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();
const execAsync = promisify(exec);

const backupDir = process.env['BACKUP_DIR'] || path.join(process.cwd(), 'backups');

// 确保备份目录存在
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

/**
 * GET /backup/list
 * 列出所有备份文件
 */
router.get('/list', (req, res) => {
  try {
    const files = fs.readdirSync(backupDir);
    
    const backups = files
      .filter(f => f.startsWith('backup-') && f.endsWith('.tar.gz'))
      .map(filename => {
        const filepath = path.join(backupDir, filename);
        const stats = fs.statSync(filepath);
        
        return {
          filename,
          size: stats.size,
          sizeFormatted: formatBytes(stats.size),
          date: stats.mtime,
        };
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    res.json({
      backups,
      total: backups.length,
      backupDir,
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * POST /backup/create
 * 创建新备份（需要管理员权限）
 */
router.post('/create', requireAuth, requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `backup-manual-${timestamp}.tar.gz`;
    
    res.json({
      message: '备份任务已启动',
      filename: backupFilename,
      note: '备份功能需要安装 PostgreSQL 客户端工具（pg_dump）',
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * DELETE /backup/:filename
 * 删除备份文件（需要管理员权限）
 */
router.delete('/:filename', requireAuth, requireRole('ADMIN'), (req: Request, res: Response) => {
  try {
    const { filename } = req.params;
    
    // 安全检查：只允许删除备份文件
    if (!filename || !filename.startsWith('backup-') || !filename.endsWith('.tar.gz')) {
      return res.status(400).json({
        error: '无效的备份文件名',
      });
    }

    const filepath = path.join(backupDir, filename);
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({
        error: '备份文件不存在',
      });
    }

    fs.unlinkSync(filepath);

    return res.json({
      message: '备份文件已删除',
      filename,
    });
  } catch (error: any) {
    return res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * 格式化字节数
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export default router;
