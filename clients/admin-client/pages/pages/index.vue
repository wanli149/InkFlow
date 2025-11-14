<template>
  <div>
    <div class="mb-8 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">页面管理</h1>
        <p class="mt-2 text-sm text-gray-700">创建和管理静态页面（如隐私政策、关于我们等）</p>
      </div>
      <NuxtLink
        to="/pages/new"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        创建页面
      </NuxtLink>
    </div>

    <!-- 筛选器 -->
    <div class="bg-white shadow rounded-lg p-4 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
          <select
            v-model="filter.status"
            @change="loadPages"
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">全部</option>
            <option value="PUBLISHED">已发布</option>
            <option value="DRAFT">草稿</option>
            <option value="ARCHIVED">已归档</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">模板</label>
          <select
            v-model="filter.template"
            @change="loadPages"
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">全部</option>
            <option value="default">默认</option>
            <option value="full-width">全宽</option>
            <option value="landing-page">落地页</option>
            <option value="contact">联系页面</option>
            <option value="faq">FAQ</option>
            <option value="privacy">隐私政策</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">搜索</label>
          <input
            v-model="filter.search"
            @input="debounceSearch"
            type="text"
            placeholder="搜索标题或内容..."
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载页面列表中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 批量操作栏 -->
    <div v-if="selectedPages.length > 0 && !loading" class="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
      <div class="flex items-center justify-between">
        <div class="text-sm text-indigo-700">
          已选择 <strong>{{ selectedPages.length }}</strong> 个页面
        </div>
        <div class="flex space-x-2">
          <button
            @click="batchDelete"
            class="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
          >
            批量删除
          </button>
          <button
            @click="clearSelection"
            class="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300"
          >
            取消选择
          </button>
        </div>
      </div>
    </div>

    <!-- 页面列表 -->
    <div v-if="!loading && !error" class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left">
              <input
                type="checkbox"
                :checked="isAllSelected"
                @change="toggleSelectAll"
                class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">模板</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">父页面</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="page in pages" :key="page.id">
            <td class="px-6 py-4">
              <input
                type="checkbox"
                :checked="selectedPages.includes(page.id)"
                @change="toggleSelect(page.id)"
                class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center">
                <span v-if="page.parent" class="text-gray-400 mr-2">└─</span>
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ page.title }}</div>
                  <div class="text-sm text-gray-500">{{ page.slug }}</div>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                :class="{
                  'bg-green-100 text-green-800': page.status === 'PUBLISHED',
                  'bg-yellow-100 text-yellow-800': page.status === 'DRAFT',
                  'bg-gray-100 text-gray-800': page.status === 'ARCHIVED',
                }"
              >
                {{ getStatusText(page.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ getTemplateText(page.template) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              <span v-if="page.parent" class="text-indigo-600">{{ page.parent.title }}</span>
              <span v-else class="text-gray-400">顶级页面</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ formatDate(page.updatedAt) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
              <a
                v-if="page.status === 'PUBLISHED'"
                :href="`http://localhost:3000/${page.slug}`"
                target="_blank"
                class="text-gray-600 hover:text-gray-900"
                title="查看页面"
              >
                查看
              </a>
              <NuxtLink
                :to="`/pages/${page.id}/edit`"
                class="text-indigo-600 hover:text-indigo-900"
              >
                编辑
              </NuxtLink>
              <button
                v-if="page.status === 'DRAFT'"
                @click="publishPage(page)"
                class="text-green-600 hover:text-green-900"
              >
                发布
              </button>
              <button
                @click="duplicatePage(page)"
                class="text-blue-600 hover:text-blue-900"
              >
                复制
              </button>
              <button
                @click="deletePage(page)"
                class="text-red-600 hover:text-red-900"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="pages.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p class="mt-2 text-sm text-gray-500">暂无页面</p>
        <NuxtLink
          to="/pages/new"
          class="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          创建第一个页面
        </NuxtLink>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="total > limit" class="mt-6 flex justify-between items-center">
      <div class="text-sm text-gray-700">
        显示 {{ pages.length }} / {{ total }} 个页面
      </div>
      <div class="flex space-x-2">
        <button
          @click="prevPage"
          :disabled="offset === 0"
          class="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
        >
          上一页
        </button>
        <button
          @click="nextPage"
          :disabled="offset + limit >= total"
          class="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
        >
          下一页
        </button>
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

const router = useRouter();
const pages = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const total = ref(0);
const limit = ref(20);
const offset = ref(0);
const selectedPages = ref<string[]>([]);

const filter = ref({
  status: '',
  template: '',
  search: '',
});

const GET_PAGES = gql`
  query GetPages($filter: PageFilterInput, $limit: Int, $offset: Int) {
    pages(filter: $filter, limit: $limit, offset: $offset) {
      id
      title
      slug
      status
      template
      parent {
        id
        title
      }
      updatedAt
    }
    pagesCount(filter: $filter)
  }
`;

const PUBLISH_PAGE = gql`
  mutation PublishPage($id: ID!) {
    publishPage(id: $id) {
      id
      status
      publishedAt
    }
  }
`;

const DUPLICATE_PAGE = gql`
  mutation DuplicatePage($id: ID!) {
    duplicatePage(id: $id) {
      id
      title
      slug
    }
  }
`;

const DELETE_PAGE = gql`
  mutation DeletePage($id: ID!) {
    deletePage(id: $id)
  }
`;

const DELETE_PAGES = gql`
  mutation DeletePages($ids: [ID!]!) {
    deletePages(ids: $ids)
  }
`;

const isAllSelected = computed(() => {
  return pages.value.length > 0 && selectedPages.value.length === pages.value.length;
});

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedPages.value = [];
  } else {
    selectedPages.value = pages.value.map(p => p.id);
  }
};

const toggleSelect = (id: string) => {
  const index = selectedPages.value.indexOf(id);
  if (index > -1) {
    selectedPages.value.splice(index, 1);
  } else {
    selectedPages.value.push(id);
  }
};

const clearSelection = () => {
  selectedPages.value = [];
};

const batchDelete = async () => {
  if (!confirm(`确定要删除选中的 ${selectedPages.value.length} 个页面吗？此操作不可恢复！`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_PAGES,
      variables: { ids: selectedPages.value },
    });

    selectedPages.value = [];
    await loadPages();
    alert('批量删除成功！');
  } catch (err: any) {
    alert('批量删除失败: ' + err.message);
    console.error('Batch delete error:', err);
  }
};

const loadPages = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const filterInput: any = {};
    if (filter.value.status) filterInput.status = filter.value.status;
    if (filter.value.template) filterInput.template = filter.value.template;
    if (filter.value.search) filterInput.search = filter.value.search;

    const result = await apolloClient.query({
      query: GET_PAGES,
      variables: {
        filter: Object.keys(filterInput).length > 0 ? filterInput : null,
        limit: limit.value,
        offset: offset.value,
      },
      fetchPolicy: 'network-only',
    });

    pages.value = result.data?.pages || [];
    total.value = result.data?.pagesCount || 0;
  } catch (err: any) {
    error.value = err.message || '加载页面列表失败';
    console.error('Load pages error:', err);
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

const getTemplateText = (template: string) => {
  const templateMap: Record<string, string> = {
    default: '默认',
    'full-width': '全宽',
    'landing-page': '落地页',
    contact: '联系页面',
    faq: 'FAQ',
    privacy: '隐私政策',
  };
  return templateMap[template] || template;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const publishPage = async (page: any) => {
  if (!confirm(`确定要发布页面"${page.title}"吗？`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: PUBLISH_PAGE,
      variables: { id: page.id },
    });

    await loadPages();
    alert('页面发布成功！');
  } catch (err: any) {
    alert('发布失败: ' + err.message);
    console.error('Publish page error:', err);
  }
};

const duplicatePage = async (page: any) => {
  if (!confirm(`确定要复制页面"${page.title}"吗？`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    const result = await apolloClient.mutate({
      mutation: DUPLICATE_PAGE,
      variables: { id: page.id },
    });

    await loadPages();
    const newPage = result.data?.duplicatePage;
    if (newPage) {
      router.push(`/pages/${newPage.id}/edit`);
    }
  } catch (err: any) {
    alert('复制失败: ' + err.message);
    console.error('Duplicate page error:', err);
  }
};

const deletePage = async (page: any) => {
  if (!confirm(`确定要删除页面"${page.title}"吗？此操作不可恢复！`)) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_PAGE,
      variables: { id: page.id },
    });

    await loadPages();
    alert('页面删除成功！');
  } catch (err: any) {
    alert('删除失败: ' + err.message);
    console.error('Delete page error:', err);
  }
};

let searchTimeout: NodeJS.Timeout;
const debounceSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    offset.value = 0;
    loadPages();
  }, 500);
};

const prevPage = () => {
  if (offset.value > 0) {
    offset.value = Math.max(0, offset.value - limit.value);
    loadPages();
  }
};

const nextPage = () => {
  if (offset.value + limit.value < total.value) {
    offset.value += limit.value;
    loadPages();
  }
};

onMounted(() => {
  loadPages();
});
</script>
