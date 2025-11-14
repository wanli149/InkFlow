import { Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  convertToWebP?: boolean;
  preserveOriginal?: boolean;
}

export interface ProcessedImage {
  buffer: Buffer;
  format: string;
  width: number;
  height: number;
  size: number;
}

@Injectable()
export class ImageProcessorService {
  private readonly logger = new Logger(ImageProcessorService.name);

  /**
   * 处理图片：压缩、调整大小、转换格式
   */
  async processImage(
    imageBuffer: Buffer,
    options: ImageProcessingOptions = {},
  ): Promise<ProcessedImage> {
    const {
      maxWidth = 2048,
      maxHeight = 2048,
      quality = 85,
      convertToWebP = true,
    } = options;

    try {
      let pipeline = sharp(imageBuffer);

      // 获取原始图片信息
      const metadata = await pipeline.metadata();
      this.logger.log(
        `Processing image: ${metadata.format}, ${metadata.width}x${metadata.height}, ${metadata.size} bytes`,
      );

      // 调整大小（保持宽高比）
      if (
        metadata.width &&
        metadata.height &&
        (metadata.width > maxWidth || metadata.height > maxHeight)
      ) {
        pipeline = pipeline.resize(maxWidth, maxHeight, {
          fit: 'inside',
          withoutEnlargement: true,
        });
        this.logger.log(`Resizing to max ${maxWidth}x${maxHeight}`);
      }

      // 转换为 WebP 格式（更好的压缩率）
      if (convertToWebP) {
        pipeline = pipeline.webp({ quality });
        this.logger.log(`Converting to WebP with quality ${quality}`);
      } else {
        // 保持原格式但压缩
        if (metadata.format === 'jpeg' || metadata.format === 'jpg') {
          pipeline = pipeline.jpeg({ quality });
        } else if (metadata.format === 'png') {
          pipeline = pipeline.png({ quality });
        }
      }

      // 执行处理
      const processedBuffer = await pipeline.toBuffer();
      const processedMetadata = await sharp(processedBuffer).metadata();

      const result: ProcessedImage = {
        buffer: processedBuffer,
        format: convertToWebP ? 'webp' : metadata.format || 'jpeg',
        width: processedMetadata.width || 0,
        height: processedMetadata.height || 0,
        size: processedBuffer.length,
      };

      const compressionRatio = metadata.size
        ? ((1 - result.size / metadata.size) * 100).toFixed(2)
        : '0';
      this.logger.log(
        `Image processed: ${result.format}, ${result.width}x${result.height}, ${result.size} bytes (${compressionRatio}% reduction)`,
      );

      return result;
    } catch (error) {
      this.logger.error(`Failed to process image: ${error}`);
      throw error;
    }
  }

  /**
   * 生成多个尺寸的缩略图
   */
  async generateThumbnails(
    imageBuffer: Buffer,
    sizes: { name: string; width: number; height: number }[],
  ): Promise<Map<string, ProcessedImage>> {
    const thumbnails = new Map<string, ProcessedImage>();

    for (const size of sizes) {
      try {
        const pipeline = sharp(imageBuffer)
          .resize(size.width, size.height, {
            fit: 'cover',
            position: 'center',
          })
          .webp({ quality: 80 });

        const buffer = await pipeline.toBuffer();
        const metadata = await sharp(buffer).metadata();

        thumbnails.set(size.name, {
          buffer,
          format: 'webp',
          width: metadata.width || size.width,
          height: metadata.height || size.height,
          size: buffer.length,
        });

        this.logger.log(
          `Generated thumbnail: ${size.name} (${size.width}x${size.height})`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to generate thumbnail ${size.name}: ${error}`,
        );
      }
    }

    return thumbnails;
  }

  /**
   * 检查是否为图片文件
   */
  isImageFile(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  /**
   * 获取推荐的处理选项
   */
  getRecommendedOptions(mimeType: string, fileSize: number): ImageProcessingOptions {
    const isImage = this.isImageFile(mimeType);
    
    if (!isImage) {
      return { convertToWebP: false };
    }

    // 小于 500KB 的图片不需要太激进的压缩
    if (fileSize < 500 * 1024) {
      return {
        maxWidth: 2048,
        maxHeight: 2048,
        quality: 90,
        convertToWebP: true,
      };
    }

    // 大图片需要更激进的压缩
    return {
      maxWidth: 1920,
      maxHeight: 1920,
      quality: 85,
      convertToWebP: true,
    };
  }
}
