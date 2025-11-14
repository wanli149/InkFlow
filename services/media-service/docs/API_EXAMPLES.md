# Media Service API 使用示例

## 完整的文件上传流程示例

### 1. 前端 Vue 组件示例

```vue
<template>
  <div class="file-upload">
    <input 
      type="file" 
      @change="handleFileSelect"
      accept="image/*"
    />
    <div v-if="uploading">上传中... {{ uploadProgress }}%</div>
    <img v-if="uploadedUrl" :src="uploadedUrl" alt="Uploaded image" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const uploading = ref(false);
const uploadProgress = ref(0);
const uploadedUrl = ref('');

const GET_UPLOAD_SIGNATURE = gql`
  mutation GetUploadSignature($input: GetUploadSignatureInput!) {
    getUploadSignature(input: $input) {
      uploadUrl
      fileKey
      uploadId
      expiresIn
    }
  }
`;

const CONFIRM_UPLOAD = gql`
  mutation ConfirmUpload($input: ConfirmUploadInput!) {
    confirmUpload(input: $input) {
      id
      url
      filename
      mimeType
      fileSize
    }
  }
`;

const { mutate: getSignature } = useMutation(GET_UPLOAD_SIGNATURE);
const { mutate: confirmUpload } = useMutation(CONFIRM_UPLOAD);

async function handleFileSelect(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  try {
    uploading.value = true;
    uploadProgress.value = 0;

    // 步骤 1: 获取上传签名
    const signatureResult = await getSignature({
      input: {
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
      },
    });

    const { uploadUrl, fileKey, uploadId } = signatureResult.data.getUploadSignature;

    // 步骤 2: 直接上传到 S3
    uploadProgress.value = 30;
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error('Upload to S3 failed');
    }

    // 步骤 3: 确认上传
    uploadProgress.value = 70;
    const confirmResult = await confirmUpload({
      input: {
        uploadId,
        fileKey,
      },
    });

    uploadProgress.value = 100;
    uploadedUrl.value = confirmResult.data.confirmUpload.url;

    console.log('Upload successful:', confirmResult.data.confirmUpload);
  } catch (error) {
    console.error('Upload failed:', error);
    alert('上传失败，请重试');
  } finally {
    uploading.value = false;
  }
}
</script>
```

### 2. React 组件示例

```tsx
import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { gql } from '@apollo/client';

const GET_UPLOAD_SIGNATURE = gql`
  mutation GetUploadSignature($input: GetUploadSignatureInput!) {
    getUploadSignature(input: $input) {
      uploadUrl
      fileKey
      uploadId
    }
  }
`;

const CONFIRM_UPLOAD = gql`
  mutation ConfirmUpload($input: ConfirmUploadInput!) {
    confirmUpload(input: $input) {
      id
      url
      filename
    }
  }
`;

export function FileUploader() {
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');
  
  const [getSignature] = useMutation(GET_UPLOAD_SIGNATURE);
  const [confirmUpload] = useMutation(CONFIRM_UPLOAD);

  const handleFileUpload = async (file: File) => {
    try {
      setUploading(true);

      // 获取上传签名
      const { data: signatureData } = await getSignature({
        variables: {
          input: {
            filename: file.name,
            contentType: file.type,
            fileSize: file.size,
          },
        },
      });

      const { uploadUrl, fileKey, uploadId } = signatureData.getUploadSignature;

      // 上传到 S3
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      // 确认上传
      const { data: confirmData } = await confirmUpload({
        variables: {
          input: { uploadId, fileKey },
        },
      });

      setUploadedUrl(confirmData.confirmUpload.url);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
      {uploadedUrl && <img src={uploadedUrl} alt="Uploaded" />}
    </div>
  );
}
```

### 3. Tiptap 编辑器集成示例

```typescript
import { Editor } from '@tiptap/core';
import Image from '@tiptap/extension-image';

// 自定义图片上传扩展
const CustomImage = Image.extend({
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handleDOMEvents: {
            paste(view, event) {
              const items = Array.from(event.clipboardData?.items || []);
              const imageItem = items.find(item => item.type.startsWith('image/'));
              
              if (imageItem) {
                event.preventDefault();
                const file = imageItem.getAsFile();
                if (file) {
                  uploadImageAndInsert(view, file);
                }
                return true;
              }
              return false;
            },
            drop(view, event) {
              const files = Array.from(event.dataTransfer?.files || []);
              const imageFile = files.find(file => file.type.startsWith('image/'));
              
              if (imageFile) {
                event.preventDefault();
                uploadImageAndInsert(view, imageFile);
                return true;
              }
              return false;
            },
          },
        },
      }),
    ];
  },
});

async function uploadImageAndInsert(view: EditorView, file: File) {
  try {
    // 获取上传签名
    const signatureResponse = await apolloClient.mutate({
      mutation: GET_UPLOAD_SIGNATURE,
      variables: {
        input: {
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        },
      },
    });

    const { uploadUrl, fileKey, uploadId } = signatureResponse.data.getUploadSignature;

    // 上传到 S3
    await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });

    // 确认上传
    const confirmResponse = await apolloClient.mutate({
      mutation: CONFIRM_UPLOAD,
      variables: {
        input: { uploadId, fileKey },
      },
    });

    const imageUrl = confirmResponse.data.confirmUpload.url;

    // 插入图片到编辑器
    const { state, dispatch } = view;
    const node = state.schema.nodes.image.create({ src: imageUrl });
    const transaction = state.tr.replaceSelectionWith(node);
    dispatch(transaction);
  } catch (error) {
    console.error('Image upload failed:', error);
  }
}

// 使用编辑器
const editor = new Editor({
  extensions: [CustomImage],
  content: '<p>Start typing...</p>',
});
```

## 查询示例

### 查询我的所有媒体文件

```graphql
query MyMedia {
  myMedia {
    id
    filename
    originalName
    mimeType
    fileSize
    url
    isPublic
    createdAt
  }
}
```

**响应示例：**

```json
{
  "data": {
    "myMedia": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "filename": "example.jpg",
        "originalName": "example.jpg",
        "mimeType": "image/jpeg",
        "fileSize": 1024000,
        "url": "https://inkflow-media.s3.amazonaws.com/uploads/user-id/1234567890-example.jpg",
        "isPublic": false,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### 查询单个媒体文件

```graphql
query GetMedia($id: String!) {
  media(id: $id) {
    id
    filename
    url
    mimeType
    fileSize
    uploaderId
    isPublic
    createdAt
  }
}
```

**变量：**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 获取私有文件的签名 URL

```graphql
query GetSignedUrl($mediaId: String!) {
  getSignedUrl(mediaId: $mediaId)
}
```

**变量：**

```json
{
  "mediaId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**响应示例：**

```json
{
  "data": {
    "getSignedUrl": "https://inkflow-media.s3.amazonaws.com/uploads/user-id/1234567890-example.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=..."
  }
}
```

## 错误处理示例

### 文件类型不允许

```json
{
  "errors": [
    {
      "message": "File type application/exe is not allowed. Allowed types: image/jpeg, image/png, image/gif, image/webp, video/mp4, application/pdf",
      "extensions": {
        "code": "BAD_REQUEST"
      }
    }
  ]
}
```

### 文件大小超限

```json
{
  "errors": [
    {
      "message": "File size exceeds maximum allowed size of 10485760 bytes",
      "extensions": {
        "code": "BAD_REQUEST"
      }
    }
  ]
}
```

### 上传会话过期

```json
{
  "errors": [
    {
      "message": "Upload session has expired",
      "extensions": {
        "code": "BAD_REQUEST"
      }
    }
  ]
}
```

### 访问私有文件被拒绝

```json
{
  "errors": [
    {
      "message": "Access denied to private file",
      "extensions": {
        "code": "FORBIDDEN"
      }
    }
  ]
}
```

## 高级用例

### 批量上传多个文件

```typescript
async function uploadMultipleFiles(files: File[]) {
  const uploadPromises = files.map(async (file) => {
    // 获取签名
    const { data: signatureData } = await getSignature({
      variables: {
        input: {
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        },
      },
    });

    const { uploadUrl, fileKey, uploadId } = signatureData.getUploadSignature;

    // 上传到 S3
    await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });

    // 确认上传
    const { data: confirmData } = await confirmUpload({
      variables: {
        input: { uploadId, fileKey },
      },
    });

    return confirmData.confirmUpload;
  });

  return await Promise.all(uploadPromises);
}
```

### 带进度条的上传

```typescript
async function uploadWithProgress(
  file: File,
  onProgress: (progress: number) => void
) {
  // 获取签名
  onProgress(10);
  const { data: signatureData } = await getSignature({
    variables: {
      input: {
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
      },
    },
  });

  const { uploadUrl, fileKey, uploadId } = signatureData.getUploadSignature;

  // 使用 XMLHttpRequest 以支持进度监听
  onProgress(20);
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const progress = 20 + (e.loaded / e.total) * 60; // 20-80%
        onProgress(progress);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        resolve(xhr.response);
      } else {
        reject(new Error('Upload failed'));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Upload failed')));

    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.send(file);
  });

  // 确认上传
  onProgress(90);
  const { data: confirmData } = await confirmUpload({
    variables: {
      input: { uploadId, fileKey },
    },
  });

  onProgress(100);
  return confirmData.confirmUpload;
}
```

### 图片预览和压缩

```typescript
async function uploadImageWithPreview(file: File) {
  // 创建预览
  const preview = await createImagePreview(file);
  
  // 压缩图片（如果需要）
  const compressedFile = await compressImage(file, {
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 0.8,
  });

  // 上传压缩后的文件
  return await uploadFile(compressedFile);
}

function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.readAsDataURL(file);
  });
}

async function compressImage(
  file: File,
  options: { maxWidth: number; maxHeight: number; quality: number }
): Promise<File> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        // 计算缩放比例
        if (width > options.maxWidth) {
          height = (height * options.maxWidth) / width;
          width = options.maxWidth;
        }
        if (height > options.maxHeight) {
          width = (width * options.maxHeight) / height;
          height = options.maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(new File([blob], file.name, { type: file.type }));
            }
          },
          file.type,
          options.quality
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
```

## 测试示例

### Jest 单元测试

```typescript
import { Test } from '@nestjs/testing';
import { MediaService } from './media.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

describe('MediaService', () => {
  let service: MediaService;
  let prisma: PrismaService;
  let storage: StorageService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [MediaService, PrismaService, StorageService],
    }).compile();

    service = module.get<MediaService>(MediaService);
    prisma = module.get<PrismaService>(PrismaService);
    storage = module.get<StorageService>(StorageService);
  });

  describe('getUploadSignature', () => {
    it('should generate upload signature for valid file', async () => {
      const input = {
        filename: 'test.jpg',
        contentType: 'image/jpeg',
        fileSize: 1024000,
      };

      const result = await service.getUploadSignature(input, 'user-123');

      expect(result).toHaveProperty('uploadUrl');
      expect(result).toHaveProperty('fileKey');
      expect(result).toHaveProperty('uploadId');
      expect(result.expiresIn).toBeGreaterThan(0);
    });

    it('should reject file with invalid type', async () => {
      const input = {
        filename: 'test.exe',
        contentType: 'application/exe',
        fileSize: 1024000,
      };

      await expect(
        service.getUploadSignature(input, 'user-123')
      ).rejects.toThrow('File type application/exe is not allowed');
    });

    it('should reject file exceeding size limit', async () => {
      const input = {
        filename: 'test.jpg',
        contentType: 'image/jpeg',
        fileSize: 20971520, // 20MB
      };

      await expect(
        service.getUploadSignature(input, 'user-123')
      ).rejects.toThrow('File size exceeds maximum allowed size');
    });
  });
});
```

## cURL 测试示例

### 1. 获取上传签名

```bash
curl -X POST http://localhost:4004/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "query": "mutation GetUploadSignature($input: GetUploadSignatureInput!) { getUploadSignature(input: $input) { uploadUrl fileKey uploadId expiresIn } }",
    "variables": {
      "input": {
        "filename": "test.jpg",
        "contentType": "image/jpeg",
        "fileSize": 1024000
      }
    }
  }'
```

### 2. 上传文件到 S3

```bash
curl -X PUT "PRESIGNED_UPLOAD_URL" \
  -H "Content-Type: image/jpeg" \
  --data-binary @test.jpg
```

### 3. 确认上传

```bash
curl -X POST http://localhost:4004/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "query": "mutation ConfirmUpload($input: ConfirmUploadInput!) { confirmUpload(input: $input) { id url filename } }",
    "variables": {
      "input": {
        "uploadId": "UPLOAD_SESSION_ID",
        "fileKey": "uploads/user-id/timestamp-test.jpg"
      }
    }
  }'
```

这些示例涵盖了 Media Service 的主要使用场景，可以作为集成参考。
