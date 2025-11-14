<template>
  <div>
    <div class="mb-8 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">内容管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理文章和页面内容</p>
      </div>
      <NuxtLink
        v-if="activeTab === 'posts'"
        to="/posts/new"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建文章
      </NuxtLink>
      <button
        v-else-if="activeTab === 'pages'"
        @click="showPageModal = true"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建页面
      </button>
    </div>

    <!-- 标签页 -->
    <div class="mb-6 border-b border-gray-200">
      <nav class="-mb-px flex space-x-8">
        <button
          @click="activeTab = 'posts'"
          :class="[
            activeTab === 'posts'
              ? 'border-indigo-500 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
          ]"
        >
          文章列表
        </button>
      </nav>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载文章列表中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 文章列表 -->
    <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览量</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="post in posts" :key="post.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ post.title }}</div>
              <div class="text-sm text-gray-500">{{ post.slug }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                :class="{
                  'bg-green-100 text-green-800': post.status === 'PUBLISHED',
                  'bg-yellow-100 text-yellow-800': post.status === 'DRAFT',
                  'bg-gray-100 text-gray-800': post.status === 'ARCHIVED',
                }"
              >
                {{ getStatusText(post.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ post.category?.name || '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ post.viewCount || 0 }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ formatDate(post.updatedAt) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <NuxtLink
                :to="`/posts/${post.id}/edit`"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                编辑
              </NuxtLink>
              <button
                @click="deletePost(post)"
                class="text-red-600 hover:text-red-900"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="posts.length === 0" class="text-center py-12">
        <p class="text-sm text-gray-500">暂无文章</p>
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

const posts = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const activeTab = ref('posts');
const showPageModal = ref(false);

const GET_POSTS = gql`
  query GetPosts {
    posts(limit: 50, orderBy: "updatedAt_DESC") {
      id
      title
      slug
      status
      category {
        id
        name
      }
      viewCount
      updatedAt
    }
  }
`;

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;

const loadPosts = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_POSTS,
      fetchPolicy: 'network-only',
    });

    posts.value = result.data?.posts || [];
  } catch (err: any) {
    error.value = err.message || '加载文章列表失败';
    console.error('Load posts error:', err);
  } finally {
    loading.value = false;
  }
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    PUBLISHED: '已发布',
    DRAFT: '草稿',
    ARCHIVED: '已归档',
  };
  return statusMap[status] || status;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN');
};

const deletePost = async (post: any) => {
  if (!confirm(`确定要删除文章"${post.title}"吗？`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_POST,
      variables: { id: post.id },
    });

    await loadPosts();
    alert('文章删除成功！');
  } catch (err: any) {
    alert('删除失败: ' + err.message);
    console.error('Delete post error:', err);
  }
};

onMounted(() => {
  loadPosts();
});
</script>
