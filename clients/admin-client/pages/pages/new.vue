<template>
  <div>
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">创建页面</h1>
          <p class="mt-2 text-sm text-gray-700">创建静态页面</p>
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
              placeholder="输入页面标题"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Slug</label>
            <input
              v-model="formData.slug"
              type="text"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="留空自动生成"
            />
            <p class="mt-1 text-xs text-gray-500">URL友好的标识符，如：about-us</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">摘要</label>
            <textarea
              v-model="formData.excerpt"
              rows="2"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="页面摘要（可选）"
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
              <option value="">无（顶级页面）</option>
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
            <label class="block text-sm font-medium text-gray-700">排序</label>
            <input
              v-model.number="formData.order"
              type="number"
              min="0"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <p class="mt-1 text-xs text-gray-500">数字越小越靠前</p>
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

          <div>
            <label class="block text-sm font-medium text-gray-700">Meta关键词</label>
            <input
              v-model="formData.metaKeywords"
              type="text"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="关键词1, 关键词2, 关键词3"
            />
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-end space-x-3">
        <NuxtLink
          to="/pages"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          取消
        </NuxtLink>
        <button
          type="button"
          @click="saveAsDraft"
          :disabled="saving"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          保存为草稿
        </button>
        <button
          type="submit"
          :disabled="saving"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ saving ? '保存中...' : '创建并发布' }}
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
const parentPages = ref<any[]>([]);

const formData = ref({
  title: '',
  slug: '',
  content: '',
  excerpt: '',
  template: 'default',
  parentId: '',
  accessLevel: 'PUBLIC',
  order: 0,
  showInMenu: true,
  enableComments: false,
  enableSidebar: true,
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
});

const GET_PARENT_PAGES = gql`
  query GetParentPages {
    pages(limit: 100) {
      id
      title
    }
  }
`;

const CREATE_PAGE = gql`
  mutation CreatePage($input: CreatePageInput!) {
    createPage(input: $input) {
      id
      title
      slug
    }
  }
`;

const loadParentPages = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const result = await apolloClient.query({
      query: GET_PARENT_PAGES,
      fetchPolicy: 'network-only',
    });

    parentPages.value = result.data?.pages || [];
  } catch (err: any) {
    console.error('Load parent pages error:', err);
  }
};

const createPage = async (status: string = 'PUBLISHED') => {
  const { $apollo } = useNuxtApp();
  const apolloClient = ($apollo as any)?.defaultClient;

  const input: any = {
    title: formData.value.title,
    content: formData.value.content,
    template: formData.value.template,
    accessLevel: formData.value.accessLevel,
    order: formData.value.order,
    showInMenu: formData.value.showInMenu,
    enableComments: formData.value.enableComments,
    enableSidebar: formData.value.enableSidebar,
    status,
  };

  if (formData.value.slug) input.slug = formData.value.slug;
  if (formData.value.excerpt) input.excerpt = formData.value.excerpt;
  if (formData.value.parentId) input.parentId = formData.value.parentId;
  if (formData.value.metaTitle) input.metaTitle = formData.value.metaTitle;
  if (formData.value.metaDescription) input.metaDescription = formData.value.metaDescription;
  if (formData.value.metaKeywords) input.metaKeywords = formData.value.metaKeywords;

  const result = await apolloClient.mutate({
    mutation: CREATE_PAGE,
    variables: { input },
  });

  return result.data?.createPage;
};

const handleSubmit = async () => {
  saving.value = true;

  try {
    await createPage('PUBLISHED');
    alert('页面创建并发布成功！');
    router.push('/pages');
  } catch (err: any) {
    alert('创建失败: ' + err.message);
    console.error('Create page error:', err);
  } finally {
    saving.value = false;
  }
};

const saveAsDraft = async () => {
  saving.value = true;

  try {
    const page = await createPage('DRAFT');
    alert('页面已保存为草稿！');
    router.push(`/pages/${page.id}/edit`);
  } catch (err: any) {
    alert('保存失败: ' + err.message);
    console.error('Save draft error:', err);
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadParentPages();
});
</script>
