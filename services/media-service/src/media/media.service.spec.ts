import { Test, TestingModule } from '@nestjs/testing';
import { MediaService } from './media.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('MediaService', () => {
  let service: MediaService;
  let prisma: PrismaService;
  let storage: StorageService;

  const mockMedia = {
    id: 'media-1',
    filename: 'test-image.jpg',
    originalName: 'test-image.jpg',
    filePath: 'uploads/user-1/1234567890-test-image.jpg',
    mimeType: 'image/jpeg',
    fileSize: BigInt(1024000),
    uploaderId: 'user-1',
    isPublic: false,
    createdAt: new Date(),
  };

  const mockUploadSession = {
    id: 'session-1',
    userId: 'user-1',
    filename: 'test-image.jpg',
    contentType: 'image/jpeg',
    fileSize: BigInt(1024000),
    status: 'PENDING',
    expiresAt: new Date(Date.now() + 3600000),
    createdAt: new Date(),
  };

  const mockPrismaService = {
    media: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    uploadSession: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockStorageService = {
    generateUploadSignature: jest.fn(),
    generateSignedUrl: jest.fn(),
    getPublicUrl: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MediaService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
      ],
    }).compile();

    service = module.get<MediaService>(MediaService);
    prisma = module.get<PrismaService>(PrismaService);
    storage = module.get<StorageService>(StorageService);

    // 设置环境变量
    process.env.MAX_FILE_SIZE = '10485760'; // 10MB
    process.env.ALLOWED_MIME_TYPES = 'image/jpeg,image/png,image/gif';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('应该被定义', () => {
    expect(service).toBeDefined();
  });

  describe('getUploadSignature', () => {
    it('应该成功生成上传签名', async () => {
      const input = {
        filename: 'test-image.jpg',
        contentType: 'image/jpeg',
        fileSize: 1024000,
      };

      mockStorageService.generateUploadSignature.mockResolvedValue({
        uploadUrl: 'https://s3.amazonaws.com/bucket/upload-url',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
        expiresIn: 3600,
      });

      mockPrismaService.uploadSession.create.mockResolvedValue(mockUploadSession);

      const result = await service.getUploadSignature(input, 'user-1');

      expect(result).toHaveProperty('uploadUrl');
      expect(result).toHaveProperty('fileKey');
      expect(result).toHaveProperty('expiresIn');
      expect(result).toHaveProperty('uploadId');
      expect(mockStorageService.generateUploadSignature).toHaveBeenCalled();
      expect(mockPrismaService.uploadSession.create).toHaveBeenCalled();
    });

    it('应该拒绝过大的文件', async () => {
      const input = {
        filename: 'large-file.jpg',
        contentType: 'image/jpeg',
        fileSize: 20971520, // 20MB
      };

      await expect(service.getUploadSignature(input, 'user-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该拒绝不允许的文件类型', async () => {
      const input = {
        filename: 'script.exe',
        contentType: 'application/x-msdownload',
        fileSize: 1024000,
      };

      await expect(service.getUploadSignature(input, 'user-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该拒绝危险文件扩展名', async () => {
      const input = {
        filename: 'malware.exe',
        contentType: 'application/octet-stream',
        fileSize: 1024000,
      };

      await expect(service.getUploadSignature(input, 'user-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该清理文件名中的特殊字符', async () => {
      const input = {
        filename: '../../../etc/passwd',
        contentType: 'image/jpeg',
        fileSize: 1024000,
      };

      mockStorageService.generateUploadSignature.mockResolvedValue({
        uploadUrl: 'https://s3.amazonaws.com/bucket/upload-url',
        fileKey: 'uploads/user-1/1234567890-passwd',
        expiresIn: 3600,
      });

      mockPrismaService.uploadSession.create.mockResolvedValue({
        ...mockUploadSession,
        filename: 'passwd', // 清理后的文件名
      });

      await service.getUploadSignature(input, 'user-1');

      expect(mockStorageService.generateUploadSignature).toHaveBeenCalledWith(
        expect.not.stringContaining('../'),
        'image/jpeg',
        'user-1',
      );
    });
  });

  describe('confirmUpload', () => {
    it('应该成功确认上传', async () => {
      const input = {
        uploadId: 'session-1',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
      };

      mockPrismaService.uploadSession.findUnique.mockResolvedValue(mockUploadSession);
      mockPrismaService.media.create.mockResolvedValue(mockMedia);
      mockPrismaService.uploadSession.update.mockResolvedValue({
        ...mockUploadSession,
        status: 'COMPLETED',
      });

      const result = await service.confirmUpload(input, 'user-1');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('filename');
      expect(result).toHaveProperty('filePath');
      expect(mockPrismaService.media.create).toHaveBeenCalled();
      expect(mockPrismaService.uploadSession.update).toHaveBeenCalledWith({
        where: { id: 'session-1' },
        data: { status: 'COMPLETED' },
      });
    });

    it('应该在上传会话不存在时抛出错误', async () => {
      const input = {
        uploadId: 'invalid-session',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
      };

      mockPrismaService.uploadSession.findUnique.mockResolvedValue(null);

      await expect(service.confirmUpload(input, 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('应该在用户不匹配时抛出错误', async () => {
      const input = {
        uploadId: 'session-1',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
      };

      mockPrismaService.uploadSession.findUnique.mockResolvedValue(mockUploadSession);

      await expect(service.confirmUpload(input, 'user-2')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该在会话已过期时抛出错误', async () => {
      const input = {
        uploadId: 'session-1',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
      };

      mockPrismaService.uploadSession.findUnique.mockResolvedValue({
        ...mockUploadSession,
        expiresAt: new Date(Date.now() - 3600000), // 已过期
      });

      await expect(service.confirmUpload(input, 'user-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该在会话状态不是 PENDING 时抛出错误', async () => {
      const input = {
        uploadId: 'session-1',
        fileKey: 'uploads/user-1/1234567890-test-image.jpg',
      };

      mockPrismaService.uploadSession.findUnique.mockResolvedValue({
        ...mockUploadSession,
        status: 'COMPLETED',
      });

      await expect(service.confirmUpload(input, 'user-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findById', () => {
    it('应该成功查找公开文件', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue({
        ...mockMedia,
        isPublic: true,
      });

      mockStorageService.getPublicUrl.mockReturnValue(
        'https://s3.amazonaws.com/bucket/uploads/user-1/1234567890-test-image.jpg',
      );

      const result = await service.findById('media-1');

      expect(result).toBeDefined();
      expect(result?.id).toBe('media-1');
      expect(result?.isPublic).toBe(true);
    });

    it('应该允许所有者访问私有文件', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(mockMedia);

      const result = await service.findById('media-1', 'user-1');

      expect(result).toBeDefined();
      expect(result?.id).toBe('media-1');
    });

    it('应该拒绝非所有者访问私有文件', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(mockMedia);

      await expect(service.findById('media-1', 'user-2')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该在文件不存在时返回 null', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(null);

      const result = await service.findById('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('findByUploader', () => {
    it('应该返回用户上传的所有文件', async () => {
      const mediaList = [
        mockMedia,
        { ...mockMedia, id: 'media-2', filename: 'test-image-2.jpg' },
      ];

      mockPrismaService.media.findMany.mockResolvedValue(mediaList);

      const result = await service.findByUploader('user-1');

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('media-1');
      expect(result[1].id).toBe('media-2');
      expect(mockPrismaService.media.findMany).toHaveBeenCalledWith({
        where: { uploaderId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('应该在用户没有上传文件时返回空数组', async () => {
      mockPrismaService.media.findMany.mockResolvedValue([]);

      const result = await service.findByUploader('user-1');

      expect(result).toHaveLength(0);
    });
  });

  describe('getSignedUrl', () => {
    it('应该为私有文件生成签名 URL', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(mockMedia);
      mockStorageService.generateSignedUrl.mockResolvedValue(
        'https://s3.amazonaws.com/bucket/uploads/user-1/1234567890-test-image.jpg?signature=xxx',
      );

      const result = await service.getSignedUrl('media-1', 'user-1');

      expect(result).toContain('signature=');
      expect(mockStorageService.generateSignedUrl).toHaveBeenCalledWith({
        fileKey: mockMedia.filePath,
        expiresIn: 3600,
      });
    });

    it('应该在文件不存在时抛出错误', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(null);

      await expect(service.getSignedUrl('invalid-id', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('应该拒绝非所有者访问私有文件的签名 URL', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue(mockMedia);

      await expect(service.getSignedUrl('media-1', 'user-2')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('应该允许任何人访问公开文件的签名 URL', async () => {
      mockPrismaService.media.findUnique.mockResolvedValue({
        ...mockMedia,
        isPublic: true,
      });

      mockStorageService.generateSignedUrl.mockResolvedValue(
        'https://s3.amazonaws.com/bucket/uploads/user-1/1234567890-test-image.jpg?signature=xxx',
      );

      const result = await service.getSignedUrl('media-1', 'user-2');

      expect(result).toContain('signature=');
    });
  });

  describe('文件验证', () => {
    it('应该接受有效的图片文件', async () => {
      const input = {
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
        fileSize: 1024000,
      };

      mockStorageService.generateUploadSignature.mockResolvedValue({
        uploadUrl: 'https://s3.amazonaws.com/bucket/upload-url',
        fileKey: 'uploads/user-1/1234567890-photo.jpg',
        expiresIn: 3600,
      });

      mockPrismaService.uploadSession.create.mockResolvedValue(mockUploadSession);

      await expect(service.getUploadSignature(input, 'user-1')).resolves.toBeDefined();
    });

    it('应该接受有效的 PNG 文件', async () => {
      const input = {
        filename: 'image.png',
        contentType: 'image/png',
        fileSize: 1024000,
      };

      mockStorageService.generateUploadSignature.mockResolvedValue({
        uploadUrl: 'https://s3.amazonaws.com/bucket/upload-url',
        fileKey: 'uploads/user-1/1234567890-image.png',
        expiresIn: 3600,
      });

      mockPrismaService.uploadSession.create.mockResolvedValue(mockUploadSession);

      await expect(service.getUploadSignature(input, 'user-1')).resolves.toBeDefined();
    });

    it('应该拒绝脚本文件', async () => {
      const dangerousFiles = [
        { filename: 'script.js', contentType: 'application/javascript' },
        { filename: 'page.php', contentType: 'application/x-httpd-php' },
        { filename: 'app.exe', contentType: 'application/x-msdownload' },
        { filename: 'script.sh', contentType: 'application/x-sh' },
      ];

      for (const file of dangerousFiles) {
        const input = {
          ...file,
          fileSize: 1024000,
        };

        await expect(service.getUploadSignature(input, 'user-1')).rejects.toThrow(
          BadRequestException,
        );
      }
    });
  });
});
