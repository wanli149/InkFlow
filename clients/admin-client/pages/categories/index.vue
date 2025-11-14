<template>
  <div>
    <div class="mb-8 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">分类管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理文章分类</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建分类
      </button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载分类列表中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 分类列表 -->
    <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名称</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slug</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">描述</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">文章数</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="category in categories" :key="category.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ category.name }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ category.slug }}
            </td>
            <td class="px-6 py-4 text-sm text-gray-500">
              {{ category.description || '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ category.postCount || 0 }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="editCategory(category)"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                编辑
              </button>
              <button
                @click="deleteCategoryConfirm(category)"
                class="text-red-600 hover:text-red-900"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="categories.length === 0" class="text-center py-12">
        <p class="text-sm text-gray-500">暂无分类</p>
      </div>
    </div>

    <!-- 创建/编辑分类弹窗 -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ showEditModal ? '编辑分类' : '创建分类' }}
        </h3>
        <form @submit.prevent="saveCategory">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">名称</label>
              <input
                v-model="formData.name"
                type="text"
                required
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Slug</label>
              <input
                v-model="formData.slug"
                type="text"
                required
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">描述</label>
              <textarea
                v-model="formData.description"
                rows="3"
                class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
              ></textarea>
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
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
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

const categories = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const saving = ref(false);
const formData = ref({
  id: '',
  name: '',
  slug: '',
  description: '',
});

const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
      slug
      description
      postCount
    }
  }
`;

const CREATE_CATEGORY = gql`
  mutation CreateCategory($input: CreateCategoryInput!) {
    createCategory(input: $input) {
      id
      name
      slug
    }
  }
`;

const UPDATE_CATEGORY = gql`
  mutation UpdateCategory($input: UpdateCategoryInput!) {
    updateCategory(input: $input) {
      id
      name
      slug
    }
  }
`;

const DELETE_CATEGORY = gql`
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
  }
`;

const loadCategories = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_CATEGORIES,
      fetchPolicy: 'network-only',
    });

    categories.value = result.data?.categories || [];
  } catch (err: any) {
    error.value = err.message || '加载分类列表失败';
    console.error('Load categories error:', err);
  } finally {
    loading.value = false;
  }
};

const saveCategory = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const input = {
      name: formData.value.name,
      slug: formData.value.slug,
      description: formData.value.description || undefined,
    };

    if (showEditModal.value) {
      await apolloClient.mutate({
        mutation: UPDATE_CATEGORY,
        variables: {
          input: {
            id: formData.value.id,
            ...input,
          },
        },
      });
    } else {
      await apolloClient.mutate({
        mutation: CREATE_CATEGORY,
        variables: { input },
      });
    }

    closeModal();
    await loadCategories();
  } catch (err: any) {
    alert('保存失败: ' + err.message);
  } finally {
    saving.value = false;
  }
};

const editCategory = (category: any) => {
  formData.value = {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description || '',
  };
  showEditModal.value = true;
};

const deleteCategoryConfirm = async (category: any) => {
  if (!confirm(`确定要删除分类"${category.name}"吗？`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_CATEGORY,
      variables: { id: category.id },
    });

    await loadCategories();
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
    description: '',
  };
};

onMounted(() => {
  loadCategories();
});
</script>
