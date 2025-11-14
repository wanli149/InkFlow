<template>
  <div class="media-uploader">
    <div
      class="upload-area"
      :class="{ 'drag-over': isDragOver }"
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragOver = true"
      @dragleave.prevent="isDragOver = false"
      @click="triggerFileInput"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/*,video/*"
        multiple
        class="hidden"
        @change="handleFileSelect"
      />
      
      <div class="upload-content">
        <svg class="upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p class="upload-text">点击或拖拽文件到此处上传</p>
        <p class="upload-hint">支持图片和视频，单个文件最大10MB</p>
      </div>
    </div>

    <!-- 上传进度 -->
    <div v-if="uploadingFiles.length > 0" class="upload-progress">
      <div v-for="file in uploadingFiles" :key="file.name" class="progress-item">
        <div class="progress-info">
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">{{ formatFileSize(file.size) }}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: file.progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ file.progress }}%</span>
      </div>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

interface UploadingFile {
  name: string;
  size: number;
  progress: number;
}

interface Emits {
  (e: 'uploaded', media: any): void;
}

const emit = defineEmits<Emits>();

const fileInput = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);
const uploadingFiles = ref<UploadingFile[]>([]);
const error = ref('');

const GET_UPLOAD_SIGNATURE = gql`
  mutation GetUploadSignature($input: GetUploadSignatureInput!) {
    getUploadSignature(input: $input) {
      uploadUrl
      mediaId
      expiresAt
    }
  }
`;

const CONFIRM_UPLOAD = gql`
  mutation ConfirmUpload($input: ConfirmUploadInput!) {
    confirmUpload(input: $input) {
      id
      filename
      mimeType
      size
      url
    }
  }
`;

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    handleFiles(Array.from(target.files));
  }
};

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false;
  if (event.dataTransfer?.files) {
    handleFiles(Array.from(event.dataTransfer.files));
  }
};

const handleFiles = async (files: File[]) => {
  error.value = '';
  
  for (const file of files) {
    // 验证文件大小
    if (file.size > 10 * 1024 * 1024) {
      error.value = `文件 ${file.name} 超过10MB限制`;
      continue;
    }

    // 验证文件类型
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      error.value = `文件 ${file.name} 类型不支持`;
      continue;
    }

    await uploadFile(file);
  }
};

const uploadFile = async (file: File) => {
  const uploadingFile: UploadingFile = {
    name: file.name,
    size: file.size,
    progress: 0,
  };
  
  uploadingFiles.value.push(uploadingFile);

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    // 1. 获取上传签名
    uploadingFile.progress = 10;
    const signatureResult = await apolloClient.mutate({
      mutation: GET_UPLOAD_SIGNATURE,
      variables: {
        input: {
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        },
      },
    });

    const { uploadUrl, mediaId } = signatureResult.data.getUploadSignature;

    // 2. 上传文件到云存储
    uploadingFile.progress = 20;
    const formData = new FormData();
    formData.append('file', file);

    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error('文件上传失败');
    }

    uploadingFile.progress = 80;

    // 3. 确认上传
    const confirmResult = await apolloClient.mutate({
      mutation: CONFIRM_UPLOAD,
      variables: {
        input: {
          mediaId,
          filename: file.name,
          mimeType: file.type,
          size: file.size,
        },
      },
    });

    uploadingFile.progress = 100;

    // 通知父组件
    emit('uploaded', confirmResult.data.confirmUpload);

    // 2秒后移除进度条
    setTimeout(() => {
      const index = uploadingFiles.value.indexOf(uploadingFile);
      if (index > -1) {
        uploadingFiles.value.splice(index, 1);
      }
    }, 2000);
  } catch (err: any) {
    error.value = `上传失败: ${err.message}`;
    const index = uploadingFiles.value.indexOf(uploadingFile);
    if (index > -1) {
      uploadingFiles.value.splice(index, 1);
    }
  }
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};
</script>

<style scoped lang="scss">
.media-uploader {
  width: 100%;
}

.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 0.5rem;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f9fafb;

  &:hover {
    border-color: #9ca3af;
    background: #f3f4f6;
  }

  &.drag-over {
    border-color: #4f46e5;
    background: #eef2ff;
  }
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.upload-icon {
  width: 3rem;
  height: 3rem;
  color: #9ca3af;
}

.upload-text {
  font-size: 1rem;
  font-weight: 500;
  color: #374151;
}

.upload-hint {
  font-size: 0.875rem;
  color: #6b7280;
}

.upload-progress {
  margin-top: 1rem;
  space-y: 0.75rem;
}

.progress-item {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 0.75rem;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.file-name {
  font-weight: 500;
  color: #374151;
}

.file-size {
  color: #6b7280;
}

.progress-bar {
  height: 0.5rem;
  background: #e5e7eb;
  border-radius: 0.25rem;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.progress-fill {
  height: 100%;
  background: #4f46e5;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.75rem;
  color: #6b7280;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  color: #dc2626;
  font-size: 0.875rem;
}

.hidden {
  display: none;
}
</style>
