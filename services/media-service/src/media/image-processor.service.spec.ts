import { Test, TestingModule } from '@nestjs/testing';
import { ImageProcessorService } from './image-processor.service';
import * as sharp from 'sharp';

describe('ImageProcessorService', () => {
  let service: ImageProcessorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ImageProcessorService],
    }).compile();

    service = module.get<ImageProcessorService>(ImageProcessorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isImageFile', () => {
    it('should return true for image MIME types', () => {
      expect(service.isImageFile('image/jpeg')).toBe(true);
      expect(service.isImageFile('image/png')).toBe(true);
      expect(service.isImageFile('image/webp')).toBe(true);
      expect(service.isImageFile('image/gif')).toBe(true);
    });

    it('should return false for non-image MIME types', () => {
      expect(service.isImageFile('application/pdf')).toBe(false);
      expect(service.isImageFile('text/plain')).toBe(false);
      expect(service.isImageFile('video/mp4')).toBe(false);
    });
  });

  describe('getRecommendedOptions', () => {
    it('should return high quality options for small images', () => {
      const options = service.getRecommendedOptions('image/jpeg', 400 * 1024);
      
      expect(options.quality).toBe(90);
      expect(options.maxWidth).toBe(2048);
      expect(options.convertToWebP).toBe(true);
    });

    it('should return aggressive compression for large images', () => {
      const options = service.getRecommendedOptions('image/jpeg', 2 * 1024 * 1024);
      
      expect(options.quality).toBe(85);
      expect(options.maxWidth).toBe(1920);
      expect(options.convertToWebP).toBe(true);
    });

    it('should not convert non-images', () => {
      const options = service.getRecommendedOptions('application/pdf', 1024 * 1024);
      
      expect(options.convertToWebP).toBe(false);
    });
  });


  describe('processImage', () => {
    it('should process and compress an image', async () => {
      // 创建一个测试图片
      const testImage = await sharp({
        create: {
          width: 1000,
          height: 1000,
          channels: 3,
          background: { r: 255, g: 0, b: 0 },
        },
      })
        .jpeg()
        .toBuffer();

      const result = await service.processImage(testImage, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 80,
        convertToWebP: true,
      });

      expect(result).toBeDefined();
      expect(result.format).toBe('webp');
      expect(result.width).toBeLessThanOrEqual(800);
      expect(result.height).toBeLessThanOrEqual(800);
      expect(result.size).toBeLessThan(testImage.length);
    });

    it('should not enlarge small images', async () => {
      const testImage = await sharp({
        create: {
          width: 500,
          height: 500,
          channels: 3,
          background: { r: 0, g: 255, b: 0 },
        },
      })
        .jpeg()
        .toBuffer();

      const result = await service.processImage(testImage, {
        maxWidth: 1000,
        maxHeight: 1000,
        quality: 85,
        convertToWebP: false,
      });

      expect(result.width).toBe(500);
      expect(result.height).toBe(500);
    });

    it('should maintain aspect ratio when resizing', async () => {
      const testImage = await sharp({
        create: {
          width: 2000,
          height: 1000,
          channels: 3,
          background: { r: 0, g: 0, b: 255 },
        },
      })
        .jpeg()
        .toBuffer();

      const result = await service.processImage(testImage, {
        maxWidth: 1000,
        maxHeight: 1000,
        quality: 85,
        convertToWebP: true,
      });

      // 宽高比应该保持 2:1
      expect(result.width / result.height).toBeCloseTo(2, 1);
    });
  });

  describe('generateThumbnails', () => {
    it('should generate multiple thumbnail sizes', async () => {
      const testImage = await sharp({
        create: {
          width: 1000,
          height: 1000,
          channels: 3,
          background: { r: 128, g: 128, b: 128 },
        },
      })
        .jpeg()
        .toBuffer();

      const sizes = [
        { name: 'small', width: 150, height: 150 },
        { name: 'medium', width: 300, height: 300 },
      ];

      const thumbnails = await service.generateThumbnails(testImage, sizes);

      expect(thumbnails.size).toBe(2);
      expect(thumbnails.has('small')).toBe(true);
      expect(thumbnails.has('medium')).toBe(true);

      const small = thumbnails.get('small');
      expect(small?.width).toBe(150);
      expect(small?.height).toBe(150);
      expect(small?.format).toBe('webp');
    });

    it('should handle errors gracefully', async () => {
      const invalidImage = Buffer.from('not an image');

      const sizes = [{ name: 'small', width: 150, height: 150 }];

      const thumbnails = await service.generateThumbnails(invalidImage, sizes);

      // 应该返回空的 Map（错误被捕获）
      expect(thumbnails.size).toBe(0);
    });
  });
});
