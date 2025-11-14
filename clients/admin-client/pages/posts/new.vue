<template>
  <div>
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">创建文章</h1>
          <p class="mt-2 text-sm text-gray-700">填写文章信息并发布</p>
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

    <form @submit.prevent="handleSubmit" class="space-y-6">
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
              placeholder="输入文章标题"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Slug *</label>
            <input
              v-model="formData.slug"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="url-friendly-slug"
            />
            <p class="mt-1 text-xs text-gray-500">URL友好的标识符，如：my-first-post</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">摘要</label>
            <textarea
              v-model="formData.excerpt"
              rows="3"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="文章摘要（可选）"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">内容 *</label>
            <TiptapEditor v-model="formData.content" />
            <p class="mt-1 text-xs text-gray-500">富文本编辑器，支持格式化文本、图片、链接等</p>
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
            <p class="mt-1 text-xs text-gray-500">按住Ctrl/Cmd可多选</p>
          </div>
        </div>
      </div>

      <!-- 访问权限 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">访问权限</h2>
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
              placeholder="SEO标题（可选）"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Meta描述</label>
            <textarea
              v-model="formData.metaDescription"
              rows="2"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="SEO描述（可选）"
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
          {{ saving ? '保存中...' : '创建文章' }}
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

const router = useRouter();
const saving = ref(false);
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
  metaTitle: '',
  metaDescription: '',
});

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

const CREATE_POST = gql`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      id
      title
      slug
    }
  }
`;

const loadData = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const result = await apolloClient.query({
      query: GET_CATEGORIES_AND_TAGS,
      fetchPolicy: 'network-only',
    });

    categories.value = result.data?.categories || [];
    tags.value = result.data?.tags || [];
  } catch (err: any) {
    console.error('Load data error:', err);
  }
};

const handleSubmit = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const input: any = {
      title: formData.value.title,
      slug: formData.value.slug,
      content: formData.value.content,
      accessLevel: formData.value.accessLevel,
    };

    if (formData.value.excerpt) {
      input.excerpt = formData.value.excerpt;
    }

    if (formData.value.categoryId) {
      input.categoryId = formData.value.categoryId;
    }

    if (formData.value.tagIds.length > 0) {
      input.tagIds = formData.value.tagIds;
    }

    if (formData.value.metaTitle) {
      input.metaTitle = formData.value.metaTitle;
    }

    if (formData.value.metaDescription) {
      input.metaDescription = formData.value.metaDescription;
    }

    const result = await apolloClient.mutate({
      mutation: CREATE_POST,
      variables: { input },
    });

    alert('文章创建成功！');
    router.push('/posts');
  } catch (err: any) {
    alert('创建失败: ' + err.message);
    console.error('Create post error:', err);
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
