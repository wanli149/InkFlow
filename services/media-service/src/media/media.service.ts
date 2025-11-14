import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { ImageProcessorService } from './image-processor.service';
import { GetUploadSignatureInput } from './dto/get-upload-signature.input';
import { ConfirmUploadInput } from './dto/confirm-upload.input';
import { UploadSignature } from './entities/upload-signature.entity';
import { Media } from './entities/media.entity';
import { FileValidator, InputSanitizer } from '@inkflow/shared-utils';

@Injectable()
export class MediaService {
  private readonly maxFileSize: number;
  private readonly allowedMimeTypes: string[];
  private readonly enableImageProcessing: boolean;

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private imageProcessor: ImageProcessorService,
  ) {
    this.maxFileSize = parseInt(process.env['MAX_FILE_SIZE'] || '10485760', 10);
    this.allowedMimeTypes = (process.env['ALLOWED_MIME_TYPES'] || '').split(',');
    this.enableImageProcessing = process.env['ENABLE_IMAGE_PROCESSING'] !== 'false';
  }

  /**
   * 验证文件类型和大小（增强版）
   */
  private validateFile(filename: string, contentType: string, fileSize: number): void {
    // 清理文件名
    const sanitizedFilename = InputSanitizer.sanitizeFilename(filename);
    
    // 检测危险文件
    if (FileValidator.isDangerousFile(sanitizedFilename, contentType)) {
      throw new BadRequestException('不允许上传可执行文件或脚本文件');
    }

    // 验证文件大小
    const sizeValidation = FileValidator.validateFileSize(fileSize, this.maxFileSize);
    if (!sizeValidation.valid) {
      throw new BadRequestException(sizeValidation.error);
    }

    // 验证文件类型
    const typeValidation = FileValidator.validateFileType(
      sanitizedFilename,
      contentType,
      ['image', 'document', 'video', 'audio'],
    );
    if (!typeValidation.valid) {
      throw new BadRequestException(typeValidation.error);
    }

    // 额外的 MIME 类型白名单检查
    if (this.allowedMimeTypes.length > 0 && !this.allowedMimeTypes.includes(contentType)) {
      throw new BadRequestException(
        `文件类型 ${contentType} 不在允许列表中`,
      );
    }
  }

  /**
   * 生成上传签名
   */
  async getUploadSignature(
    input: GetUploadSignatureInput,
    userId: string,
  ): Promise<UploadSignature> {
    const { filename, contentType, fileSize } = input;

    // 验证文件（增强版）
    this.validateFile(filename, contentType, fileSize);
    
    // 清理文件名
    const sanitizedFilename = InputSanitizer.sanitizeFilename(filename);

    // 生成上传签名（使用清理后的文件名）
    const signature = await this.storage.generateUploadSignature(
      sanitizedFilename,
      contentType,
      userId,
    );

    // 创建上传会话
    const expiresAt = new Date(Date.now() + signature.expiresIn * 1000);
    const uploadSession = await this.prisma.uploadSession.create({
      data: {
        userId,
        filename: sanitizedFilename,
        contentType,
        fileSize: BigInt(fileSize),
        status: 'PENDING',
        expiresAt,
      },
    });

    return {
      uploadUrl: signature.uploadUrl,
      fileKey: signature.fileKey,
      expiresIn: signature.expiresIn,
      uploadId: uploadSession.id,
    };
  }

  /**
   * 确认上传完成
   */
  async confirmUpload(input: ConfirmUploadInput, userId: string): Promise<Media> {
    const { uploadId, fileKey } = input;

    // 查找上传会话
    const uploadSession = await this.prisma.uploadSession.findUnique({
      where: { id: uploadId },
    });

    if (!uploadSession) {
      throw new NotFoundException('Upload session not found');
    }

    if (uploadSession.userId !== userId) {
      throw new BadRequestException('Upload session does not belong to user');
    }

    if (uploadSession.status !== 'PENDING') {
      throw new BadRequestException('Upload session is not in pending state');
    }

    if (uploadSession.expiresAt < new Date()) {
      throw new BadRequestException('Upload session has expired');
    }

    // 创建媒体记录
    const media = await this.prisma.media.create({
      data: {
        filename: uploadSession.filename,
        originalName: uploadSession.filename,
        filePath: fileKey,
        mimeType: uploadSession.contentType,
        fileSize: uploadSession.fileSize,
        uploaderId: userId,
        isPublic: false, // 默认私有
      },
    });

    // 更新上传会话状态
    await this.prisma.uploadSession.update({
      where: { id: uploadId },
      data: { status: 'COMPLETED' },
    });

    return this.toMediaEntity(media);
  }

  /**
   * 根据 ID 查找媒体文件
   */
  async findById(id: string, userId?: string): Promise<Media | null> {
    const media = await this.prisma.media.findUnique({
      where: { id },
    });

    if (!media) {
      return null;
    }

    // 检查访问权限
    if (!media.isPublic && media.uploaderId !== userId) {
      throw new BadRequestException('Access denied to private file');
    }

    return this.toMediaEntity(media);
  }

  /**
   * 获取用户上传的媒体文件列表
   */
  async findByUploader(uploaderId: string): Promise<Media[]> {
    const mediaList = await this.prisma.media.findMany({
      where: { uploaderId },
      orderBy: { createdAt: 'desc' },
    });

    return mediaList.map((media: any) => this.toMediaEntity(media));
  }

  /**
   * 转换为 GraphQL 实体
   */
  private toMediaEntity(media: {
    id: string;
    filename: string;
    originalName: string;
    filePath: string;
    mimeType: string;
    fileSize: bigint;
    uploaderId: string;
    isPublic: boolean;
    createdAt: Date;
  }): Media {
    const url = media.isPublic
      ? this.storage.getPublicUrl(media.filePath)
      : ''; // 私有文件需要单独请求签名 URL

    return {
      id: media.id,
      filename: media.filename,
      originalName: media.originalName,
      filePath: media.filePath,
      mimeType: media.mimeType,
      fileSize: Number(media.fileSize),
      uploaderId: media.uploaderId,
      isPublic: media.isPublic,
      url,
      createdAt: media.createdAt,
    };
  }

  /**
   * 生成私有文件的签名 URL
   */
  async getSignedUrl(mediaId: string, userId: string): Promise<string> {
    const media = await this.prisma.media.findUnique({
      where: { id: mediaId },
    });

    if (!media) {
      throw new NotFoundException('Media file not found');
    }

    // 检查访问权限
    if (!media.isPublic && media.uploaderId !== userId) {
      throw new BadRequestException('Access denied to private file');
    }

    return await this.storage.generateSignedUrl({
      fileKey: media.filePath,
      expiresIn: 3600, // 1小时
    });
  }

  /**
   * 处理上传的图片（压缩、转换格式）
   * 注意：这个方法用于直接上传场景，不是预签名 URL 场景
   */
  async processAndUploadImage(
    imageBuffer: Buffer,
    filename: string,
    mimeType: string,
    userId: string,
  ): Promise<Media> {
    // 检查是否为图片
    if (!this.imageProcessor.isImageFile(mimeType)) {
      throw new BadRequestException('File is not an image');
    }

    // 获取推荐的处理选项
    const options = this.imageProcessor.getRecommendedOptions(
      mimeType,
      imageBuffer.length,
    );

    // 处理图片
    const processed = await this.imageProcessor.processImage(
      imageBuffer,
      options,
    );

    // 生成新文件名（如果转换了格式）
    const sanitizedFilename = InputSanitizer.sanitizeFilename(filename);
    const finalFilename = processed.format === 'webp'
      ? sanitizedFilename.replace(/\.[^.]+$/, '.webp')
      : sanitizedFilename;

    // 上传到存储
    const fileKey = `images/${userId}/${Date.now()}-${finalFilename}`;
    await this.storage.uploadBuffer(
      processed.buffer,
      fileKey,
      `image/${processed.format}`,
    );

    // 创建媒体记录
    const media = await this.prisma.media.create({
      data: {
        filename: finalFilename,
        originalName: filename,
        filePath: fileKey,
        mimeType: `image/${processed.format}`,
        fileSize: BigInt(processed.size),
        uploaderId: userId,
        isPublic: false,
      },
    });

    return this.toMediaEntity(media);
  }

  /**
   * 为已上传的图片生成缩略图
   */
  async generateThumbnailsForMedia(
    mediaId: string,
    userId: string,
  ): Promise<{ [key: string]: string }> {
    const media = await this.prisma.media.findUnique({
      where: { id: mediaId },
    });

    if (!media) {
      throw new NotFoundException('Media file not found');
    }

    if (media.uploaderId !== userId) {
      throw new BadRequestException('Access denied');
    }

    if (!this.imageProcessor.isImageFile(media.mimeType)) {
      throw new BadRequestException('File is not an image');
    }

    // 下载原始图片
    const imageBuffer = await this.storage.downloadFile(media.filePath);

    // 生成缩略图
    const thumbnailSizes = [
      { name: 'small', width: 150, height: 150 },
      { name: 'medium', width: 300, height: 300 },
      { name: 'large', width: 600, height: 600 },
    ];

    const thumbnails = await this.imageProcessor.generateThumbnails(
      imageBuffer,
      thumbnailSizes,
    );

    // 上传缩略图
    const thumbnailUrls: { [key: string]: string } = {};
    for (const [sizeName, thumbnail] of thumbnails.entries()) {
      const thumbnailKey = `thumbnails/${media.id}/${sizeName}.webp`;
      await this.storage.uploadBuffer(
        thumbnail.buffer,
        thumbnailKey,
        'image/webp',
      );
      thumbnailUrls[sizeName] = this.storage.getPublicUrl(thumbnailKey);
    }

    return thumbnailUrls;
  }
}
