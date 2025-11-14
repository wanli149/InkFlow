<template>
  <div>
    <div class="mb-8 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">媒体管理</h1>
        <p class="mt-2 text-sm text-gray-700">上传和管理图片、视频等媒体文件</p>
      </div>
      <button
        @click="showUploader = !showUploader"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        {{ showUploader ? '隐藏上传' : '上传文件' }}
      </button>
    </div>

    <!-- 上传区域 -->
    <div v-if="showUploader" class="mb-6">
      <MediaUploader @uploaded="handleUploaded" />
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载媒体文件中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 媒体网格 -->
    <div v-else>
      <div v-if="mediaFiles.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div
          v-for="media in mediaFiles"
          :key="media.id"
          class="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow"
        >
          <div class="aspect-square bg-gray-100 flex items-center justify-center">
            <img
              v-if="media.mimeType?.startsWith('image/')"
              :src="media.url"
              :alt="media.filename"
              class="w-full h-full object-cover"
            />
            <div v-else class="text-gray-400">
              <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div class="p-3">
            <p class="text-sm font-medium text-gray-900 truncate">{{ media.filename }}</p>
            <p class="text-xs text-gray-500">{{ formatFileSize(media.fileSize) }}</p>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="bg-white shadow rounded-lg p-12 text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">暂无媒体文件</h3>
        <p class="mt-1 text-sm text-gray-500">开始上传您的第一个文件</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const mediaFiles = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const showUploader = ref(false);

const GET_MY_MEDIA = gql`
  query GetMyMedia {
    myMedia {
      id
      filename
      mimeType
      fileSize
      url
      createdAt
    }
  }
`;

const loadMedia = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_MY_MEDIA,
      fetchPolicy: 'network-only',
    });

    mediaFiles.value = result.data?.myMedia || [];
  } catch (err: any) {
    error.value = err.message || '加载媒体文件失败';
    console.error('Load media error:', err);
  } finally {
    loading.value = false;
  }
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

const handleUploaded = (media: any) => {
  // 添加到列表顶部
  mediaFiles.value.unshift(media);
  showUploader.value = false;
};

onMounted(() => {
  loadMedia();
});
</script>
