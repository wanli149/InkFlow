<template>
  <div>
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">编辑文章</h1>
          <p class="mt-2 text-sm text-gray-700">修改文章信息</p>
        </div>
        <NuxtLink
          to="/posts"
          class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回列表
        </NuxtLink>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载文章数据中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 编辑表单 -->
    <form v-else @submit.prevent="handleSubmit" class="space-y-6">
      <!-- 基本信息 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">基本信息</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">标题 *</label>
            <input
              v-model="formData.title"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Slug *</label>
            <input
              v-model="formData.slug"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">摘要</label>
            <textarea
              v-model="formData.excerpt"
              rows="3"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">内容 *</label>
            <TiptapEditor v-model="formData.content" />
          </div>
        </div>
      </div>

      <!-- 分类和标签 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">分类和标签</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">分类</label>
            <select
              v-model="formData.categoryId"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="">无分类</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">标签</label>
            <select
              v-model="formData.tagIds"
              multiple
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              size="4"
            >
              <option v-for="tag in tags" :key="tag.id" :value="tag.id">
                {{ tag.name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- 访问权限和状态 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">访问权限和状态</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">访问级别</label>
            <select
              v-model="formData.accessLevel"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="PUBLIC">公开</option>
              <option value="PAID">付费会员</option>
              <option value="TIER_1">会员等级1</option>
              <option value="TIER_2">会员等级2</option>
              <option value="TIER_3">会员等级3</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">状态</label>
            <select
              v-model="formData.status"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="DRAFT">草稿</option>
              <option value="PUBLISHED">已发布</option>
              <option value="ARCHIVED">已归档</option>
            </select>
          </div>
        </div>
      </div>

      <!-- SEO设置 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">SEO设置</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Meta标题</label>
            <input
              v-model="formData.metaTitle"
              type="text"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Meta描述</label>
            <textarea
              v-model="formData.metaDescription"
              rows="2"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-end space-x-3">
        <NuxtLink
          to="/posts"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          取消
        </NuxtLink>
        <button
          type="submit"
          :disabled="saving"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ saving ? '保存中...' : '保存更改' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const route = useRoute();
const router = useRouter();
const postId = route.params.id as string;

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const categories = ref<any[]>([]);
const tags = ref<any[]>([]);

const formData = ref({
  title: '',
  slug: '',
  content: '',
  excerpt: '',
  categoryId: '',
  tagIds: [] as string[],
  accessLevel: 'PUBLIC',
  status: 'DRAFT',
  metaTitle: '',
  metaDescription: '',
});

const GET_POST = gql`
  query GetPost($id: ID!) {
    post(id: $id) {
      id
      title
      slug
      content
      excerpt
      accessLevel
      status
      category {
        id
      }
      tags {
        id
      }
      metaTitle
      metaDescription
    }
  }
`;

const GET_CATEGORIES_AND_TAGS = gql`
  query GetCategoriesAndTags {
    categories {
      id
      name
    }
    tags {
      id
      name
    }
  }
`;

const UPDATE_POST = gql`
  mutation UpdatePost($input: UpdatePostInput!) {
    updatePost(input: $input) {
      id
      title
      slug
      content
      excerpt
      accessLevel
      status
      metaTitle
      metaDescription
    }
  }
`;

const loadData = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    // 加载文章数据和分类标签
    const [postResult, dataResult] = await Promise.all([
      apolloClient.query({
        query: GET_POST,
        variables: { id: postId },
        fetchPolicy: 'network-only',
      }),
      apolloClient.query({
        query: GET_CATEGORIES_AND_TAGS,
        fetchPolicy: 'network-only',
      }),
    ]);

    const post = postResult.data?.post;
    if (!post) {
      throw new Error('文章不存在');
    }

    formData.value = {
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt || '',
      categoryId: post.category?.id || '',
      tagIds: post.tags?.map((t: any) => t.id) || [],
      accessLevel: post.accessLevel,
      status: post.status,
      metaTitle: post.metaTitle || '',
      metaDescription: post.metaDescription || '',
    };

    categories.value = dataResult.data?.categories || [];
    tags.value = dataResult.data?.tags || [];
  } catch (err: any) {
    error.value = err.message || '加载文章失败';
    console.error('Load post error:', err);
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  // 验证必填字段
  if (!formData.value.title || !formData.value.title.trim()) {
    alert('请输入文章标题');
    return;
  }

  if (!formData.value.slug || !formData.value.slug.trim()) {
    alert('请输入文章 Slug');
    return;
  }

  if (!formData.value.content || !formData.value.content.trim()) {
    alert('请输入文章内容');
    return;
  }

  // 检查认证状态
  const token = localStorage.getItem('admin_token') || sessionStorage.getItem('admin_token');
  console.log('[Edit Post] Auth token check:', token ? 'Found' : 'NOT FOUND');
  
  if (!token) {
    alert('未登录或登录已过期，请重新登录');
    router.push('/login');
    return;
  }

  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo client not available');
    }

    // 构建输入对象，严格只包含 UpdatePostInput 中定义的字段
    const input: Record<string, any> = {
      id: postId,
      title: formData.value.title.trim(),
      slug: formData.value.slug.trim(),
      content: formData.value.content,
      accessLevel: formData.value.accessLevel,
      status: formData.value.status,
    };

    // 只在有值时添加可选字段
    if (formData.value.excerpt && formData.value.excerpt.trim()) {
      input.excerpt = formData.value.excerpt.trim();
    }

    // categoryId 可以为空字符串表示移除分类
    if (formData.value.categoryId !== undefined) {
      if (formData.value.categoryId && formData.value.categoryId.trim()) {
        input.categoryId = formData.value.categoryId;
      } else {
        input.categoryId = null;
      }
    }

    // tagIds 可以为空数组
    if (formData.value.tagIds !== undefined) {
      input.tagIds = formData.value.tagIds;
    }

    if (formData.value.metaTitle && formData.value.metaTitle.trim()) {
      input.metaTitle = formData.value.metaTitle.trim();
    }

    if (formData.value.metaDescription && formData.value.metaDescription.trim()) {
      input.metaDescription = formData.value.metaDescription.trim();
    }

    console.log('Submitting update with input:', JSON.stringify(input, null, 2));

    const response = await apolloClient.mutate({
      mutation: UPDATE_POST,
      variables: { input },
    });

    console.log('Update response:', response);

    alert('文章更新成功！');
    router.push('/posts');
  } catch (err: any) {
    console.error('Update post error:', err);
    console.error('Error details:', JSON.stringify(err, null, 2));
    
    // 提供更详细的错误信息
    let errorMessage = '更新失败';
    if (err.graphQLErrors && err.graphQLErrors.length > 0) {
      const gqlError = err.graphQLErrors[0];
      console.error('GraphQL Error:', gqlError);
      
      // 尝试获取更详细的验证错误信息
      if (gqlError.extensions) {
        console.error('Error extensions:', gqlError.extensions);
        if (gqlError.extensions.response) {
          console.error('Response:', gqlError.extensions.response);
        }
      }
      
      errorMessage = gqlError.message || errorMessage;
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    alert(`更新失败: ${errorMessage}\n\n请查看控制台获取详细信息`);
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
