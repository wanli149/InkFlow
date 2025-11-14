import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export interface UploadSignature {
  uploadUrl: string;
  fileKey: string;
  expiresIn: number;
}

export interface SignedUrlOptions {
  fileKey: string;
  expiresIn?: number;
}

@Injectable()
export class StorageService {
  private s3Client: S3Client;
  private bucket: string;
  private region: string;

  constructor() {
    this.region = process.env['AWS_REGION'] || 'us-east-1';
    this.bucket = process.env['AWS_S3_BUCKET'] || '';

    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: process.env['AWS_ACCESS_KEY_ID'] || '',
        secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'] || '',
      },
    });
  }

  /**
   * 生成预签名上传 URL
   */
  async generateUploadSignature(
    filename: string,
    contentType: string,
    userId: string,
  ): Promise<UploadSignature> {
    const timestamp = Date.now();
    const fileKey = `uploads/${userId}/${timestamp}-${filename}`;
    const expiresIn = parseInt(process.env['UPLOAD_SIGNATURE_EXPIRY'] || '3600', 10);

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn });

    return {
      uploadUrl,
      fileKey,
      expiresIn,
    };
  }

  /**
   * 生成预签名下载 URL (用于私有文件访问)
   */
  async generateSignedUrl(options: SignedUrlOptions): Promise<string> {
    const { fileKey, expiresIn = 3600 } = options;

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }

  /**
   * 获取公共文件 URL
   */
  getPublicUrl(fileKey: string): string {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${fileKey}`;
  }

  /**
   * 上传 Buffer 到 S3
   */
  async uploadBuffer(
    buffer: Buffer,
    fileKey: string,
    contentType: string,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
      Body: buffer,
      ContentType: contentType,
    });

    await this.s3Client.send(command);
  }

  /**
   * 从 S3 下载文件
   */
  async downloadFile(fileKey: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
    });

    const response = await this.s3Client.send(command);
    const stream = response.Body as any;
    
    // 将流转换为 Buffer
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    
    return Buffer.concat(chunks);
  }
}
