# 图片处理功能文档

## 概述

Media Service 集成了强大的图片处理功能，支持自动压缩、格式转换和缩略图生成。

## 功能特性

### 1. 自动图片压缩

- 智能压缩算法，减少文件大小 25-50%
- 保持视觉质量
- 根据原始文件大小自动调整压缩策略

### 2. WebP 格式转换

- 自动转换为 WebP 格式
- 比 JPEG/PNG 小 25-35%
- 更快的加载速度
- 支持透明度和动画

### 3. 智能尺寸调整

- 自动调整过大的图片
- 保持宽高比
- 不放大小图片
- 可配置最大尺寸

### 4. 缩略图生成

- 支持多种尺寸（small、medium、large）
- 智能裁剪和缩放
- WebP 格式输出

## 使用方法

### 直接上传并处理

```typescript
const media = await mediaService.processAndUploadImage(
  imageBuffer,
  'photo.jpg',
  'image/jpeg',
  userId,
);
```

### 为已上传图片生成缩略图

```typescript
const thumbnailUrls = await mediaService.generateThumbnailsForMedia(
  mediaId,
  userId,
);

// 返回:
// {
//   small: 'https://...',
//   medium: 'https://...',
//   large: 'https://...'
// }
```

## 配置选项

### 环境变量

```bash
# 启用图片处理
ENABLE_IMAGE_PROCESSING=true

# 最大文件大小（字节）
MAX_FILE_SIZE=10485760
```

### 处理选项

```typescript
interface ImageProcessingOptions {
  maxWidth?: number;        // 最大宽度（默认 2048）
  maxHeight?: number;       // 最大高度（默认 2048）
  quality?: number;         // 质量 1-100（默认 85）
  convertToWebP?: boolean;  // 转换为 WebP（默认 true）
}
```

## 压缩策略

### 小文件（< 500KB）

- 质量: 90%
- 最大尺寸: 2048x2048
- 轻度压缩，保持高质量

### 大文件（≥ 500KB）

- 质量: 85%
- 最大尺寸: 1920x1920
- 激进压缩，显著减小文件大小

## 性能指标

### 压缩效果

- JPEG → WebP: 减少 25-35%
- PNG → WebP: 减少 40-50%
- 处理时间: < 1 秒（1000x1000 图片）

### 示例

```
原始文件: photo.jpg (2.5 MB, 3000x2000)
处理后: photo.webp (850 KB, 1920x1280)
减少: 66% 文件大小
```

## 支持的格式

### 输入格式

- JPEG / JPG
- PNG
- WebP
- GIF（静态）
- TIFF
- BMP

### 输出格式

- WebP（推荐）
- JPEG
- PNG

## 最佳实践

### 1. 上传前验证

```typescript
if (!imageProcessor.isImageFile(mimeType)) {
  throw new BadRequestException('File is not an image');
}
```

### 2. 使用推荐选项

```typescript
const options = imageProcessor.getRecommendedOptions(
  mimeType,
  fileSize,
);
```

### 3. 异步处理大图

对于大图片，考虑使用队列异步处理：

```typescript
// 先保存原始文件
const media = await saveOriginal(file);

// 异步处理
await queue.add('process-image', { mediaId: media.id });
```

### 4. 缓存处理结果

```typescript
// 缓存缩略图 URL
await redis.setex(
  `thumbnails:${mediaId}`,
  3600,
  JSON.stringify(thumbnailUrls),
);
```

## 故障排查

### 问题 1: 处理失败

**原因**: 文件损坏或格式不支持

**解决方案**:
```typescript
try {
  const result = await imageProcessor.processImage(buffer, options);
} catch (error) {
  logger.error('Image processing failed', error);
  // 保存原始文件，不处理
}
```

### 问题 2: 内存不足

**原因**: 处理超大图片

**解决方案**:
- 限制最大文件大小
- 增加 Node.js 内存限制: `--max-old-space-size=4096`
- 使用流式处理

### 问题 3: 处理速度慢

**解决方案**:
- 使用异步队列
- 降低质量设置
- 使用 CDN 缓存处理结果

## 相关文档

- [Media Service API](./API_EXAMPLES.md)
- [集成指南](./INTEGRATION_GUIDE.md)
- [Sharp 文档](https://sharp.pixelplumbing.com/)
