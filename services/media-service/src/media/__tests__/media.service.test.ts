import { Test, TestingModule } from '@nestjs/testing';
import { MediaService } from '../media.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';

describe('MediaService', () => {
  let service: MediaService;
  let prismaService: PrismaService;
  let storageService: StorageService;

  const mockMedia = {
    id: 'media-1',
    filename: 'test.jpg',
    originalName: 'test-image.jpg',
    mimeType: 'image/jpeg',
    fileSize: 1024,
    filePath: '/uploads/test.jpg',
    isPublic: true,
    userId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MediaService,
        {
          provide: PrismaService,
          useValue: {
            media: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: StorageService,
          useValue: {
            generateUploadSignature: jest.fn(),
            getPublicUrl: jest.fn(),
            generateSignedUrl: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MediaService>(MediaService);
    prismaService = module.get<PrismaService>(PrismaService);
    storageService = module.get<StorageService>(StorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    it('应该查找单个媒体', async () => {
      (prismaService.media.findUnique as jest.Mock).mockResolvedValue(mockMedia);
      (storageService.getPublicUrl as jest.Mock).mockReturnValue('https://example.com/test.jpg');

      const result = await service.findById('media-1', 'user-1');

      expect(result).toBeDefined();
      expect(result?.id).toBe('media-1');
      expect(prismaService.media.findUnique).toHaveBeenCalledWith({
        where: { id: 'media-1' },
      });
    });

    it('应该在媒体不存在时返回null', async () => {
      (prismaService.media.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.findById('nonexistent', 'user-1');

      expect(result).toBeNull();
    });
  });

  describe('findByUploader', () => {
    it('应该查找用户上传的所有媒体', async () => {
      (prismaService.media.findMany as jest.Mock).mockResolvedValue([mockMedia]);
      (storageService.getPublicUrl as jest.Mock).mockReturnValue('https://example.com/test.jpg');

      const result = await service.findByUploader('user-1');

      expect(result).toHaveLength(1);
      expect(prismaService.media.findMany).toHaveBeenCalledWith({
        where: { uploaderId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      });
    });
  });
});
