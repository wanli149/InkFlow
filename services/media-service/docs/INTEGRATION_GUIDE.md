# Media Service 集成指南

## Gateway 集成

### 1. 更新 Gateway 配置

在 `services/gateway/src/index.ts` 中添加 Media Service 到 Subgraph 列表：

```typescript
const subgraphs = [
  { name: 'auth', url: 'http://localhost:4001/graphql' },
  { name: 'content', url: 'http://localhost:4002/graphql' },
  { name: 'media', url: 'http://localhost:4004/graphql' }, // 新增
  // ... 其他服务
];
```

### 2. 启动服务顺序

```bash
# 1. 启动基础设施
docker-compose up -d

# 2. 启动 Auth Service
cd services/auth-service
npm run dev

# 3. 启动 Content Service
cd services/content-service
npm run dev

# 4. 启动 Media Service
cd services/media-service
npm run dev

# 5. 启动 Gateway
cd services/gateway
npm run dev
```

## Content Service 集成

### 在文章编辑器中使用文件上传

```typescript
// 1. 获取上传签名
const { data } = await apolloClient.mutate({
  mutation: gql`
    mutation GetUploadSignature($input: GetUploadSignatureInput!) {
      getUploadSignature(input: $input) {
        uploadUrl
        fileKey
        uploadId
      }
    }
  `,
  variables: {
    input: {
      filename: file.name,
      contentType: file.type,
      fileSize: file.size,
    },
  },
});

// 2. 直接上传到 S3
await fetch(data.getUploadSignature.uploadUrl, {
  method: 'PUT',
  body: file,
  headers: {
    'Content-Type': file.type,
  },
});

// 3. 确认上传
const { data: mediaData } = await apolloClient.mutate({
  mutation: gql`
    mutation ConfirmUpload($input: ConfirmUploadInput!) {
      confirmUpload(input: $input) {
        id
        url
      }
    }
  `,
  variables: {
    input: {
      uploadId: data.getUploadSignature.uploadId,
      fileKey: data.getUploadSignature.fileKey,
    },
  },
});

// 4. 使用媒体 URL
const imageUrl = mediaData.confirmUpload.url;
```

## Theme Client 集成

### Tiptap 编辑器图片上传

```vue
<script setup lang="ts">
import { useEditor } from '@tiptap/vue-3';
import Image from '@tiptap/extension-image';

const editor = useEditor({
  extensions: [
    Image.configure({
      inline: true,
      allowBase64: false,
    }),
  ],
});

async function handleImageUpload(file: File) {
  // 1. 获取上传签名
  const signature = await getUploadSignature({
    filename: file.name,
    contentType: file.type,
    fileSize: file.size,
  });

  // 2. 上传到 S3
  await uploadToS3(signature.uploadUrl, file);

  // 3. 确认上传
  const media = await confirmUpload({
    uploadId: signature.uploadId,
    fileKey: signature.fileKey,
  });

  // 4. 插入图片到编辑器
  editor.value?.chain().focus().setImage({ src: media.url }).run();
}
</script>
```

## 使用 MinIO 进行本地开发

### 1. 启动 MinIO

```bash
docker-compose up -d minio
```

MinIO 控制台：`http://localhost:9001`
- 用户名：`inkflow_minio`
- 密码：`inkflow_minio_password`

### 2. 创建 Bucket

在 MinIO 控制台中创建名为 `inkflow-media` 的 bucket。

### 3. 配置 Media Service

更新 `.env` 文件使用 MinIO：

```env
# MinIO 配置（本地开发）
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=inkflow_minio
AWS_SECRET_ACCESS_KEY=inkflow_minio_password
AWS_S3_BUCKET=inkflow-media

# MinIO Endpoint（需要在代码中配置）
S3_ENDPOINT=http://localhost:9000
S3_FORCE_PATH_STYLE=true
```

### 4. 更新 StorageService

在 `storage.service.ts` 中添加 MinIO 支持：

```typescript
this.s3Client = new S3Client({
  region: this.region,
  endpoint: process.env['S3_ENDPOINT'], // MinIO endpoint
  forcePathStyle: process.env['S3_FORCE_PATH_STYLE'] === 'true',
  credentials: {
    accessKeyId: process.env['AWS_ACCESS_KEY_ID'] || '',
    secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'] || '',
  },
});
```

## 生产环境配置

### AWS S3

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_production_key
AWS_SECRET_ACCESS_KEY=your_production_secret
AWS_S3_BUCKET=inkflow-media-prod
```

### 阿里云 OSS

需要修改 `StorageService` 以支持 OSS SDK：

```typescript
import OSS from 'ali-oss';

// 在 constructor 中
if (process.env['STORAGE_TYPE'] === 'oss') {
  this.ossClient = new OSS({
    region: process.env['OSS_REGION'],
    accessKeyId: process.env['OSS_ACCESS_KEY_ID'],
    accessKeySecret: process.env['OSS_ACCESS_KEY_SECRET'],
    bucket: process.env['OSS_BUCKET'],
  });
}
```

## 安全建议

### 1. CORS 配置

在 S3/MinIO 中配置 CORS：

```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://yourdomain.com"],
      "AllowedMethods": ["GET", "PUT"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

### 2. 文件类型验证

严格限制允许的文件类型：

```env
ALLOWED_MIME_TYPES=image/jpeg,image/png,image/gif,image/webp
```

### 3. 文件大小限制

根据需求设置合理的文件大小限制：

```env
MAX_FILE_SIZE=10485760  # 10MB
```

### 4. 私有文件访问

确保私有文件只能通过签名 URL 访问：

```typescript
// 设置 S3 bucket 为私有
// 使用 getSignedUrl 生成临时访问 URL
```

## 监控和日志

### 1. 上传成功率监控

```typescript
// 在 MediaService 中添加日志
console.log(`Upload session created: ${uploadSession.id}`);
console.log(`Upload confirmed: ${media.id}`);
```

### 2. 存储使用量监控

```sql
-- 查询总存储使用量
SELECT SUM(file_size) as total_bytes FROM media;

-- 查询用户存储使用量
SELECT uploader_id, SUM(file_size) as total_bytes 
FROM media 
GROUP BY uploader_id;
```

### 3. 过期会话清理

创建定时任务清理过期的上传会话：

```typescript
// 在 MediaService 中添加
async cleanupExpiredSessions() {
  await this.prisma['uploadSession'].deleteMany({
    where: {
      status: 'PENDING',
      expiresAt: {
        lt: new Date(),
      },
    },
  });
}
```

## 故障排查

### 问题：上传签名 URL 无法访问

**解决方案：**
1. 检查 S3/MinIO 服务是否运行
2. 检查 AWS 凭证是否正确
3. 检查 bucket 是否存在
4. 检查网络连接

### 问题：文件上传后无法访问

**解决方案：**
1. 检查文件是否真的上传到 S3
2. 检查 `isPublic` 字段设置
3. 对于私有文件，使用 `getSignedUrl` 获取访问 URL
4. 检查 S3 bucket 权限设置

### 问题：上传会话过期

**解决方案：**
1. 增加 `UPLOAD_SIGNATURE_EXPIRY` 时间
2. 在客户端实现重试机制
3. 优化上传流程，减少等待时间

## 性能优化

### 1. 并发上传

支持多文件并发上传：

```typescript
const uploads = files.map(file => uploadFile(file));
await Promise.all(uploads);
```

### 2. 断点续传

使用 S3 Multipart Upload 支持大文件断点续传。

### 3. CDN 集成

配置 CloudFront 或阿里云 CDN 加速文件访问：

```typescript
getPublicUrl(fileKey: string): string {
  const cdnDomain = process.env['CDN_DOMAIN'];
  if (cdnDomain) {
    return `https://${cdnDomain}/${fileKey}`;
  }
  return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${fileKey}`;
}
```

## 下一步功能

- [ ] 图片压缩和缩略图生成
- [ ] 视频转码支持
- [ ] 文件删除功能
- [ ] 文件版本管理
- [ ] 文件病毒扫描
- [ ] 存储配额管理
- [ ] 文件分享功能
