<template>
  <div>
    <!-- 返回按钮 -->
    <div class="mb-6">
      <button
        @click="$router.back()"
        class="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeftIcon class="h-4 w-4 mr-1" />
        返回广告位列表
      </button>
    </div>

    <!-- 页面标题和操作 -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">广告活动管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理广告活动和统计数据</p>
      </div>
      <div class="mt-4 sm:mt-0">
        <button
          type="button"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          @click="showCreateModal = true"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          创建活动
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-sm text-red-600">加载失败: {{ error }}</p>
      <button
        @click="loadCampaigns"
        class="mt-2 text-sm text-red-700 hover:text-red-800 underline"
      >
        重试
      </button>
    </div>

    <div v-else-if="!campaigns.length" class="text-center py-12 bg-white rounded-lg shadow">
      <ChartBarIcon class="mx-auto h-12 w-12 text-gray-400" />
      <p class="mt-2 text-sm text-gray-500">暂无广告活动</p>
    </div>

    <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              活动名称
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              广告位
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              时间范围
            </th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              展示/点击
            </th>
            <th scope="col" class="relative px-6 py-3">
              <span class="sr-only">操作</span>
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="campaign in campaigns" :key="campaign.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ campaign.campaignName }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-500">{{ campaign.adSlot?.name || '-' }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-500">
                {{ formatDate(campaign.startDate) }} - {{ formatDate(campaign.endDate) }}
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">
                {{ campaign.impressionCount }} / {{ campaign.clickCount }}
              </div>
              <div class="text-xs text-gray-500">
                CTR: {{ calculateCTR(campaign) }}%
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="viewStats(campaign)"
                class="text-indigo-600 hover:text-indigo-900 mr-4"
              >
                统计
              </button>
              <button
                @click="deleteCampaign(campaign.id)"
                class="text-red-600 hover:text-red-900"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 创建活动模态框 -->
    <CampaignFormModal
      :show="showCreateModal"
      @close="showCreateModal = false"
      @saved="handleSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, PlusIcon, ChartBarIcon } from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const showCreateModal = ref(false);

// GraphQL 查询
const GET_AD_CAMPAIGNS = gql`
  query GetAdCampaigns {
    allAdCampaigns {
      id
      campaignName
      startDate
      endDate
      clickCount
      impressionCount
      adSlot {
        id
        name
      }
    }
  }
`;

// 状态管理
const campaigns = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

// 加载广告活动数据
const loadCampaigns = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_AD_CAMPAIGNS,
      fetchPolicy: 'network-only',
    });

    if (result.data?.allAdCampaigns) {
      campaigns.value = result.data.allAdCampaigns;
    }
  } catch (err: any) {
    error.value = err.message || '加载广告活动失败';
    console.error('Load campaigns error:', err);
    campaigns.value = [];
  } finally {
    loading.value = false;
  }
};

// 格式化日期
const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

// 计算点击率
const calculateCTR = (campaign: any) => {
  if (campaign.impressionCount === 0) return '0.00';
  return ((campaign.clickCount / campaign.impressionCount) * 100).toFixed(2);
};

// 查看统计
const viewStats = (campaign: any) => {
  alert(`活动统计\n\n展示次数: ${campaign.impressionCount}\n点击次数: ${campaign.clickCount}\n点击率: ${calculateCTR(campaign)}%`);
};

// 删除活动
const deleteCampaign = async (id: string) => {
  if (!confirm('确定要删除此广告活动吗？')) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: gql`
        mutation DeleteAdCampaign($id: ID!) {
          deleteAdCampaign(id: $id)
        }
      `,
      variables: { id },
    });

    await loadCampaigns();
  } catch (err: any) {
    alert('删除失败: ' + err.message);
  }
};

// 保存成功
const handleSaved = async () => {
  showCreateModal.value = false;
  await loadCampaigns();
};

// 页面挂载时加载数据
onMounted(() => {
  loadCampaigns();
});
</script>
