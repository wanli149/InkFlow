<template>
  <div class="orders-page">
    <div class="page-header">
      <h1 class="page-title">订单记录</h1>
    </div>

    <div class="orders-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-button"
        :class="{ 'is-active': currentTab === tab.value }"
        @click="currentTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else-if="filteredOrders.length === 0" class="empty-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
      </svg>
      <p>暂无订单记录</p>
    </div>

    <div v-else class="orders-list">
      <div
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-item"
      >
        <div class="order-header">
          <div class="order-info">
            <span class="order-id">订单号: {{ order.id }}</span>
            <span class="order-time">{{ formatTime(order.createdAt) }}</span>
          </div>
          <span class="order-status" :class="`status-${order.status.toLowerCase()}`">
            {{ getStatusLabel(order.status) }}
          </span>
        </div>

        <div class="order-content">
          <div class="order-type">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <component :is="getOrderIcon(order.type)" />
            </svg>
            <span>{{ getOrderTypeLabel(order.type) }}</span>
          </div>
          <div class="order-amount">¥{{ order.amount }}</div>
        </div>

        <div v-if="order.description" class="order-description">
          {{ order.description }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  middleware: 'auth'
})

interface Order {
  id: string
  type: string
  amount: number
  status: string
  description?: string
  createdAt: string
}

const loading = ref(false)
const orders = ref<Order[]>([])
const currentTab = ref('all')

const tabs = [
  { value: 'all', label: '全部' },
  { value: 'RESOURCE_ACCESS', label: '资源购买' },
  { value: 'POINTS_PURCHASE', label: '积分充值' },
  { value: 'DONATION', label: '打赏' }
]

const filteredOrders = computed(() => {
  if (currentTab.value === 'all') {
    return orders.value
  }
  return orders.value.filter(o => o.type === currentTab.value)
})

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: '待支付',
    PAID: '已支付',
    CANCELLED: '已取消',
    REFUNDED: '已退款',
    EXPIRED: '已过期'
  }
  return labels[status] || status
}

const getOrderTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    RESOURCE_ACCESS: '资源购买',
    POINTS_PURCHASE: '积分充值',
    DONATION: '打赏',
    SPONSORSHIP: '赞助'
  }
  return labels[type] || type
}

const getOrderIcon = (type: string) => {
  // 返回对应的 SVG path
  return 'path'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

// 模拟加载数据
setTimeout(() => {
  orders.value = Array.from({ length: 15 }, (_, i) => ({
    id: `order-${Date.now()}-${i}`,
    type: ['RESOURCE_ACCESS', 'POINTS_PURCHASE', 'DONATION'][Math.floor(Math.random() * 3)],
    amount: [9.9, 19.9, 49.9, 99.9][Math.floor(Math.random() * 4)],
    status: ['PAID', 'PENDING', 'CANCELLED'][Math.floor(Math.random() * 3)],
    description: Math.random() > 0.5 ? '测试订单描述' : undefined,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
  }))
}, 500)
</script>

<style scoped>
.orders-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.orders-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid #e5e7eb;
  overflow-x: auto;
}

.tab-button {
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  color: #6b7280;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  white-space: nowrap;
}

.tab-button:hover {
  color: #667eea;
}

.tab-button.is-active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  color: #6b7280;
}

.spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon {
  width: 4rem;
  height: 4rem;
  color: #d1d5db;
  margin-bottom: 1rem;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-item {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.order-id {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
}

.order-time {
  font-size: 0.75rem;
  color: #6b7280;
}

.order-status {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-paid {
  background: #d1fae5;
  color: #065f46;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-cancelled,
.status-refunded,
.status-expired {
  background: #fee2e2;
  color: #991b1b;
}

.order-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.order-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
}

.order-type svg {
  width: 1.25rem;
  height: 1.25rem;
}

.order-amount {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

.order-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.5rem;
}
</style>
