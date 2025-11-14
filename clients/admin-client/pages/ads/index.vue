<template>
  <div>
    <!-- 页面标题和操作 -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">广告位管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理广告位和广告活动</p>
      </div>
      <div class="mt-4 sm:mt-0 flex space-x-3">
        <button
          type="button"
          class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          @click="navigateTo('/ads/campaigns')"
        >
          广告活动
        </button>
        <button
          type="button"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          @click="showCreateModal = true"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          添加广告位
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-sm text-red-600">加载失败: {{ error.message }}</p>
    </div>

    <div v-else-if="!adSlots.length" class="text-center py-12 bg-white rounded-lg shadow">
      <RectangleStackIcon class="mx-auto h-12 w-12 text-gray-400" />
      <p class="mt-2 text-sm text-gray-500">暂无广告位，点击右上角添加</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="slot in adSlots"
        :key="slot.id"
        class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
      >
        <div class="px-4 py-5 sm:p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-medium text-gray-900">{{ slot.name }}</h3>
            <span
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                slot.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              ]"
            >
              {{ slot.isActive ? '启用' : '禁用' }}
            </span>
          </div>

          <div class="space-y-2 mb-4">
            <div class="flex items-center text-sm text-gray-500">
              <span class="font-medium mr-2">ID:</span>
              <code class="bg-gray-100 px-2 py-0.5 rounded text-xs">{{ slot.slotId }}</code>
            </div>
            <div v-if="slot.adCode" class="text-sm text-gray-500">
              <span class="font-medium">代码长度:</span> {{ slot.adCode.length }} 字符
            </div>
          </div>

          <div class="flex space-x-2">
            <button
              @click="viewSlot(slot)"
              class="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              查看
            </button>
            <button
              @click="editSlot(slot)"
              class="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              编辑
            </button>
            <button
              @click="deleteSlot(slot.id)"
              class="inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
            >
              <TrashIcon class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑广告位模态框 -->
    <AdSlotFormModal
      :show="showCreateModal || !!editingSlot"
      :slot="editingSlot"
      @close="closeModal"
      @saved="handleSaved"
    />

    <!-- 查看广告位模态框 -->
    <AdSlotViewModal
      :show="!!viewingSlot"
      :slot="viewingSlot"
      @close="viewingSlot = null"
    />
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, TrashIcon, RectangleStackIcon } from '@heroicons/vue/24/outline';
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const showCreateModal = ref(false);
const editingSlot = ref<any>(null);
const viewingSlot = ref<any>(null);
const adSlots = ref<any[]>([]);
const loading = ref(true);
const error = ref<any>(null);

// GraphQL 查询
const GET_AD_SLOTS = gql`
  query GetAdSlots {
    adSlots {
      id
      slotId
      name
      adCode
      isActive
      createdAt
      updatedAt
    }
  }
`;

const DELETE_AD_SLOT = gql`
  mutation DeleteAdSlot($id: ID!) {
    deleteAdSlot(id: $id)
  }
`;

// 加载广告位列表
const loadAdSlots = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_AD_SLOTS,
      fetchPolicy: 'network-only',
    });

    adSlots.value = result.data?.adSlots || [];
  } catch (err: any) {
    error.value = err;
    console.error('Load ad slots error:', err);
  } finally {
    loading.value = false;
  }
};

// 查看广告位
const viewSlot = (slot: any) => {
  viewingSlot.value = slot;
};

// 编辑广告位
const editSlot = (slot: any) => {
  editingSlot.value = { ...slot };
};

// 删除广告位
const deleteSlot = async (id: string) => {
  if (!confirm('确定要删除此广告位吗？此操作不可恢复。')) {
    return;
  }

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    await apolloClient.mutate({
      mutation: DELETE_AD_SLOT,
      variables: { id },
    });

    await loadAdSlots();
  } catch (err: any) {
    alert('删除失败: ' + err.message);
  }
};

// 关闭模态框
const closeModal = () => {
  showCreateModal.value = false;
  editingSlot.value = null;
};

// 保存成功
const handleSaved = async () => {
  closeModal();
  await loadAdSlots();
};

// 页面加载时获取数据
onMounted(() => {
  loadAdSlots();
});
</script>
