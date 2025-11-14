<template>
  <div>
    <div class="mb-8 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">标签管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理文章标签</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建标签
      </button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载标签列表中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 标签列表 -->
    <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名称</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slug</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="tag in tags" :key="tag.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <span class="px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800">
                  {{ tag.name }}
                </span>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ tag.slug }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="editTag(tag)"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                编辑
              </button>
              <button
                @click="deleteTagConfirm(tag)"
                class="text-red-600 hover:text-red-900"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="tags.length === 0" class="text-center py-12">
        <p class="text-sm text-gray-500">暂无标签</p>
      </div>
    </div>

    <!-- 创建/编辑标签弹窗 -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ showEditModal ? '编辑标签' : '创建标签' }}
        </h3>
        <form @submit.prevent="saveTag">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">名称</label>
              <input
                v-model="formData.name"
                type="text"
                required
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Slug</label>
              <input
                v-model="formData.slug"
                type="text"
                required
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

          </div>
          <div class="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {{ saving ? '保存中...' : '保存' }}
            </button>
          </div>
        </form>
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

const tags = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const saving = ref(false);
const formData = ref({
  id: '',
  name: '',
  slug: '',
});

const GET_TAGS = gql`
  query GetTags {
    tags {
      id
      name
      slug
    }
  }
`;

const CREATE_TAG = gql`
  mutation CreateTag($input: CreateTagInput!) {
    createTag(input: $input) {
      id
      name
      slug
    }
  }
`;

const UPDATE_TAG = gql`
  mutation UpdateTag($input: UpdateTagInput!) {
    updateTag(input: $input) {
      id
      name
      slug
    }
  }
`;

const DELETE_TAG = gql`
  mutation DeleteTag($id: ID!) {
    deleteTag(id: $id)
  }
`;

const loadTags = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_TAGS,
      fetchPolicy: 'network-only',
    });

    tags.value = result.data?.tags || [];
  } catch (err: any) {
    error.value = err.message || '加载标签列表失败';
    console.error('Load tags error:', err);
  } finally {
    loading.value = false;
  }
};

const saveTag = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const input = {
      name: formData.value.name,
      slug: formData.value.slug,
    };

    if (showEditModal.value) {
      await apolloClient.mutate({
        mutation: UPDATE_TAG,
        variables: {
          input: {
            id: formData.value.id,
            ...input,
          },
        },
      });
    } else {
      await apolloClient.mutate({
        mutation: CREATE_TAG,
        variables: { input },
      });
    }

    closeModal();
    await loadTags();
  } catch (err: any) {
    alert('保存失败: ' + err.message);
  } finally {
    saving.value = false;
  }
};

const editTag = (tag: any) => {
  formData.value = {
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
  };
  showEditModal.value = true;
};

const deleteTagConfirm = async (tag: any) => {
  if (!confirm(`确定要删除标签"${tag.name}"吗？`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_TAG,
      variables: { id: tag.id },
    });

    await loadTags();
  } catch (err: any) {
    alert('删除失败: ' + err.message);
  }
};

const closeModal = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  formData.value = {
    id: '',
    name: '',
    slug: '',
  };
};

onMounted(() => {
  loadTags();
});
</script>
