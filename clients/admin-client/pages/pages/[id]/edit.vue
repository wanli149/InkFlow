<template>
  <div>
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">编辑页面</h1>
          <p class="mt-2 text-sm text-gray-700">修改页面内容和设置</p>
        </div>
        <NuxtLink
          to="/pages"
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
      <p class="mt-2 text-sm text-gray-500">加载页面数据中...</p>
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
            <label class="block text-sm font-medium text-gray-700">Slug</label>
            <input
              v-model="formData.slug"
              type="text"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">摘要</label>
            <textarea
              v-model="formData.excerpt"
              rows="2"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">内容 *</label>
            <TiptapEditor v-model="formData.content" />
          </div>
        </div>
      </div>

      <!-- 页面设置 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">页面设置</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">页面模板</label>
            <select
              v-model="formData.template"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="default">默认（带侧边栏）</option>
              <option value="full-width">全宽（无侧边栏）</option>
              <option value="landing-page">落地页</option>
              <option value="contact">联系页面</option>
              <option value="faq">FAQ页面</option>
              <option value="privacy">隐私政策</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">父页面</label>
            <select
              v-model="formData.parentId"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option :value="null">无（顶级页面）</option>
              <option v-for="page in parentPages" :key="page.id" :value="page.id">
                {{ page.title }}
              </option>
            </select>
          </div>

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

          <div>
            <label class="block text-sm font-medium text-gray-700">排序</label>
            <input
              v-model.number="formData.order"
              type="number"
              min="0"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        </div>

        <div class="mt-4 space-y-3">
          <label class="flex items-center">
            <input
              v-model="formData.showInMenu"
              type="checkbox"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span class="ml-2 text-sm text-gray-700">在导航菜单中显示</span>
          </label>

          <label class="flex items-center">
            <input
              v-model="formData.enableComments"
              type="checkbox"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span class="ml-2 text-sm text-gray-700">启用评论</span>
          </label>

          <label class="flex items-center">
            <input
              v-model="formData.enableSidebar"
              type="checkbox"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span class="ml-2 text-sm text-gray-700">显示侧边栏</span>
          </label>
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

          <div>
            <label class="block text-sm font-medium text-gray-700">Meta关键词</label>
            <input
              v-model="formData.metaKeywords"
              type="text"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-between items-center">
        <button
          v-if="formData.slug"
          type="button"
          @click="previewPage"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <svg class="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          预览页面
        </button>
        <div class="flex space-x-3">
          <NuxtLink
            to="/pages"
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
const pageId = route.params.id as string;

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const parentPages = ref<any[]>([]);

const formData = ref({
  title: '',
  slug: '',
  content: '',
  excerpt: '',
  template: 'default',
  parentId: null as string | null,
  accessLevel: 'PUBLIC',
  status: 'DRAFT',
  order: 0,
  showInMenu: true,
  enableComments: false,
  enableSidebar: true,
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
});

const GET_PAGE = gql`
  query GetPage($id: ID!) {
    page(id: $id) {
      id
      title
      slug
      content
      excerpt
      template
      parentId
      accessLevel
      status
      order
      showInMenu
      enableComments
      enableSidebar
      metaTitle
      metaDescription
      metaKeywords
    }
    pages(limit: 100) {
      id
      title
    }
  }
`;

const UPDATE_PAGE = gql`
  mutation UpdatePage($input: UpdatePageInput!) {
    updatePage(input: $input) {
      id
      title
      slug
    }
  }
`;

const loadPage = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const result = await apolloClient.query({
      query: GET_PAGE,
      variables: { id: pageId },
      fetchPolicy: 'network-only',
    });

    const page = result.data?.page;
    if (!page) {
      throw new Error('页面不存在');
    }

    formData.value = {
      title: page.title || '',
      slug: page.slug || '',
      content: page.content || '',
      excerpt: page.excerpt || '',
      template: page.template || 'default',
      parentId: page.parentId || null,
      accessLevel: page.accessLevel || 'PUBLIC',
      status: page.status || 'DRAFT',
      order: page.order || 0,
      showInMenu: page.showInMenu ?? true,
      enableComments: page.enableComments ?? false,
      enableSidebar: page.enableSidebar ?? true,
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      metaKeywords: page.metaKeywords || '',
    };

    parentPages.value = (result.data?.pages || []).filter((p: any) => p.id !== pageId);
  } catch (err: any) {
    error.value = err.message || '加载页面失败';
    console.error('Load page error:', err);
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const input: any = {
      id: pageId,
      title: formData.value.title,
      slug: formData.value.slug,
      content: formData.value.content,
      template: formData.value.template,
      accessLevel: formData.value.accessLevel,
      status: formData.value.status,
      order: formData.value.order,
      showInMenu: formData.value.showInMenu,
      enableComments: formData.value.enableComments,
      enableSidebar: formData.value.enableSidebar,
    };

    if (formData.value.excerpt) input.excerpt = formData.value.excerpt;
    if (formData.value.parentId) input.parentId = formData.value.parentId;
    if (formData.value.metaTitle) input.metaTitle = formData.value.metaTitle;
    if (formData.value.metaDescription) input.metaDescription = formData.value.metaDescription;
    if (formData.value.metaKeywords) input.metaKeywords = formData.value.metaKeywords;

    await apolloClient.mutate({
      mutation: UPDATE_PAGE,
      variables: { input },
    });

    alert('页面更新成功！');
    router.push('/pages');
  } catch (err: any) {
    alert('更新失败: ' + err.message);
    console.error('Update page error:', err);
  } finally {
    saving.value = false;
  }
};

const previewPage = () => {
  const themeUrl = 'http://localhost:3001'; // 主题端URL
  const previewUrl = `${themeUrl}/${formData.value.slug}`;
  window.open(previewUrl, '_blank');
};

onMounted(() => {
  loadPage();
});
</script>
