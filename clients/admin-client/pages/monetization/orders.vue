<template>
  <div>
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">支付记录</h1>
          <p class="mt-2 text-sm text-gray-700">查看和管理所有支付订单</p>
        </div>
        <NuxtLink
          to="/monetization/subscriptions"
          class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回会员订阅
        </NuxtLink>
      </div>
    </div>

    <!-- 筛选器 -->
    <div class="mb-6 bg-white shadow rounded-lg p-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">订单状态</label>
          <select
            v-model="filterStatus"
            @change="loadOrders"
            class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">全部状态</option>
            <option value="PENDING">待支付</option>
            <option value="PAID">已支付</option>
            <option value="CANCELLED">已取消</option>
            <option value="REFUNDED">已退款</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载订单列表中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- 订单列表 -->
    <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">订单号</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">金额</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">支付方式</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="order in orders" :key="order.id">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ order.id.substring(0, 8) }}...
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ order.userId.substring(0, 8) }}...
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              ¥{{ order.amount.toFixed(2) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ getPaymentMethodText(order.paymentMethod) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                :class="getStatusClass(order.status)"
              >
                {{ getStatusText(order.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ formatDate(order.createdAt) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="viewOrder(order)"
                class="text-indigo-600 hover:text-indigo-900"
              >
                查看详情
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 空状态 -->
      <div v-if="orders.length === 0" class="text-center py-12">
        <p class="text-sm text-gray-500">暂无订单</p>
      </div>
    </div>

    <!-- 订单详情弹窗 -->
    <div
      v-if="selectedOrder"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50"
      @click.self="selectedOrder = null"
    >
      <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-lg font-medium text-gray-900">订单详情</h3>
          <button @click="selectedOrder = null" class="text-gray-400 hover:text-gray-500">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500">订单 ID</p>
              <p class="mt-1 text-sm text-gray-900 font-mono">{{ selectedOrder.id }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">状态</p>
              <p class="mt-1">
                <span
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  :class="getStatusClass(selectedOrder.status)"
                >
                  {{ getStatusText(selectedOrder.status) }}
                </span>
              </p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">金额</p>
              <p class="mt-1 text-sm text-gray-900">¥{{ selectedOrder.amount.toFixed(2) }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">支付方式</p>
              <p class="mt-1 text-sm text-gray-900">{{ getPaymentMethodText(selectedOrder.paymentMethod) }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">创建时间</p>
              <p class="mt-1 text-sm text-gray-900">{{ formatDate(selectedOrder.createdAt) }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">更新时间</p>
              <p class="mt-1 text-sm text-gray-900">{{ formatDate(selectedOrder.updatedAt) }}</p>
            </div>
          </div>

          <!-- 订阅信息 -->
          <div v-if="selectedOrder.tierId" class="mt-4 pt-4 border-t border-gray-200">
            <h4 class="text-sm font-medium text-gray-900 mb-3">订阅信息</h4>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm font-medium text-gray-500">会员等级ID</p>
                <p class="mt-1 text-sm text-gray-900">{{ selectedOrder.tierId }}</p>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500">订单类型</p>
                <p class="mt-1 text-sm text-gray-900">
                  <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    会员订阅
                  </span>
                </p>
              </div>
            </div>
          </div>

          <!-- 额外信息 -->
          <div v-if="selectedOrder.metadata && Object.keys(selectedOrder.metadata).length > 0" class="mt-4 pt-4 border-t border-gray-200">
            <h4 class="text-sm font-medium text-gray-900 mb-2">额外信息</h4>
            <div class="bg-gray-50 p-3 rounded text-xs">
              <div v-for="(value, key) in selectedOrder.metadata" :key="key" class="flex justify-between py-1">
                <span class="font-medium text-gray-600">{{ key }}:</span>
                <span class="text-gray-900">{{ value }}</span>
              </div>
            </div>
          </div>
        </div>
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

const orders = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const filterStatus = ref('');
const selectedOrder = ref<any>(null);

const GET_ORDERS = gql`
  query GetAllOrders($status: OrderStatus, $skip: Float, $take: Float) {
    allOrders(status: $status, skip: $skip, take: $take) {
      id
      userId
      amount
      paymentMethod
      status
      tierId
      metadata
      createdAt
      updatedAt
    }
  }
`;

const loadOrders = async () => {
  loading.value = true;
  error.value = null;

  try {
    // 检查认证信息
    const token = localStorage.getItem('admin_token') || sessionStorage.getItem('admin_token');
    const userStr = localStorage.getItem('admin_user') || sessionStorage.getItem('admin_user');
    
    console.log('Token exists:', !!token);
    if (userStr) {
      const user = JSON.parse(userStr);
      console.log('User role:', user.role);
    }

    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const variables: any = {
      skip: 0,
      take: 100,
    };

    if (filterStatus.value) {
      variables.status = filterStatus.value;
    }

    const result = await apolloClient.query({
      query: GET_ORDERS,
      variables,
      fetchPolicy: 'network-only',
    });

    orders.value = result.data?.allOrders || [];
  } catch (err: any) {
    error.value = err.message || '加载订单列表失败';
    console.error('Load orders error:', err);
  } finally {
    loading.value = false;
  }
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    PENDING: '待支付',
    PAID: '已支付',
    CANCELLED: '已取消',
    REFUNDED: '已退款',
  };
  return statusMap[status] || status;
};

const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
    REFUNDED: 'bg-red-100 text-red-800',
  };
  return classMap[status] || 'bg-gray-100 text-gray-800';
};

const getPaymentMethodText = (method: string) => {
  const methodMap: Record<string, string> = {
    ALIPAY: '支付宝',
    WECHAT: '微信支付',
    STRIPE: 'Stripe',
  };
  return methodMap[method] || method;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN');
};

const viewOrder = (order: any) => {
  selectedOrder.value = order;
};

onMounted(() => {
  loadOrders();
});
</script>
