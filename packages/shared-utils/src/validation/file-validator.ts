import * as path from 'path';

/**
 * 文件验证工具
 */
export class FileValidator {
  // 允许的图片类型
  private static readonly IMAGE_MIME_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ];

  // 允许的文档类型
  private static readonly DOCUMENT_MIME_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
  ];

  // 允许的视频类型
  private static readonly VIDEO_MIME_TYPES = [
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/x-msvideo',
    'video/webm',
  ];

  // 允许的音频类型
  private static readonly AUDIO_MIME_TYPES = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'audio/webm',
  ];

  /**
   * 验证文件类型
   */
  static validateFileType(
    filename: string,
    mimeType: string,
    allowedTypes: FileType[] = ['image'],
  ): { valid: boolean; error?: string } {
    const allowedMimeTypes = this.getAllowedMimeTypes(allowedTypes);

    if (!allowedMimeTypes.includes(mimeType)) {
      return {
        valid: false,
        error: `不支持的文件类型: ${mimeType}`,
      };
    }

    // 验证文件扩展名
    const ext = path.extname(filename).toLowerCase();
    const expectedExts = this.getExpectedExtensions(mimeType);

    if (!expectedExts.includes(ext)) {
      return {
        valid: false,
        error: `文件扩展名与 MIME 类型不匹配`,
      };
    }

    return { valid: true };
  }

  /**
   * 验证文件大小
   */
  static validateFileSize(
    fileSize: number,
    maxSize: number = 10 * 1024 * 1024, // 默认 10MB
  ): { valid: boolean; error?: string } {
    if (fileSize > maxSize) {
      return {
        valid: false,
        error: `文件大小超过限制 (最大 ${this.formatFileSize(maxSize)})`,
      };
    }

    return { valid: true };
  }

  /**
   * 验证图片尺寸
   */
  static validateImageDimensions(
    width: number,
    height: number,
    maxWidth: number = 4096,
    maxHeight: number = 4096,
  ): { valid: boolean; error?: string } {
    if (width > maxWidth || height > maxHeight) {
      return {
        valid: false,
        error: `图片尺寸超过限制 (最大 ${maxWidth}x${maxHeight})`,
      };
    }

    return { valid: true };
  }

  /**
   * 检测危险文件
   */
  static isDangerousFile(filename: string, mimeType: string): boolean {
    const dangerousExtensions = [
      '.exe', '.bat', '.cmd', '.com', '.pif', '.scr',
      '.vbs', '.js', '.jar', '.sh', '.php', '.asp',
    ];

    const ext = path.extname(filename).toLowerCase();

    if (dangerousExtensions.includes(ext)) {
      return true;
    }

    // 检测可执行的 MIME 类型
    const dangerousMimeTypes = [
      'application/x-msdownload',
      'application/x-executable',
      'application/x-sh',
      'text/x-php',
    ];

    if (dangerousMimeTypes.includes(mimeType)) {
      return true;
    }

    return false;
  }

  /**
   * 获取允许的 MIME 类型列表
   */
  private static getAllowedMimeTypes(types: FileType[]): string[] {
    const mimeTypes: string[] = [];

    for (const type of types) {
      switch (type) {
        case 'image':
          mimeTypes.push(...this.IMAGE_MIME_TYPES);
          break;
        case 'document':
          mimeTypes.push(...this.DOCUMENT_MIME_TYPES);
          break;
        case 'video':
          mimeTypes.push(...this.VIDEO_MIME_TYPES);
          break;
        case 'audio':
          mimeTypes.push(...this.AUDIO_MIME_TYPES);
          break;
      }
    }

    return mimeTypes;
  }

  /**
   * 获取 MIME 类型对应的文件扩展名
   */
  private static getExpectedExtensions(mimeType: string): string[] {
    const extensionMap: Record<string, string[]> = {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/webp': ['.webp'],
      'image/svg+xml': ['.svg'],
      'application/pdf': ['.pdf'],
      'video/mp4': ['.mp4'],
      'audio/mpeg': ['.mp3'],
      // 添加更多映射...
    };

    return extensionMap[mimeType] || [];
  }

  /**
   * 格式化文件大小
   */
  private static formatFileSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }
}

export type FileType = 'image' | 'document' | 'video' | 'audio';
