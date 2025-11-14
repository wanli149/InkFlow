<template>
  <div class="points-history">
    <div class="history-header">
      <h3 class="history-title">积分历史</h3>
      <div class="filter-buttons">
        <button
          v-for="type in filterTypes"
          :key="type.value"
          class="filter-button"
          :class="{ 'is-active': currentFilter === type.value }"
          @click="currentFilter = type.value"
        >
          {{ type.label }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else-if="filteredTransactions.length === 0" class="empty-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
      </svg>
      <p>暂无积分记录</p>
    </div>

    <div v-else class="transactions-list">
      <div
        v-for="transaction in paginatedTransactions"
        :key="transaction.id"
        class="transaction-item"
        :class="{ 'is-income': transaction.amount > 0, 'is-expense': transaction.amount < 0 }"
      >
        <div class="transaction-icon">
          <component :is="getTransactionIcon(transaction.type)" />
        </div>
        
        <div class="transaction-content">
          <div class="transaction-header">
            <span class="transaction-type">{{ getTransactionTypeLabel(transaction.type) }}</span>
            <span class="transaction-amount" :class="{ 'is-positive': transaction.amount > 0, 'is-negative': transaction.amount < 0 }">
              {{ transaction.amount > 0 ? '+' : '' }}{{ transaction.amount }}
            </span>
          </div>
          
          <div class="transaction-details">
            <span class="transaction-reason">{{ transaction.reason }}</span>
            <span class="transaction-balance">余额: {{ transaction.balance }}</span>
          </div>
          
          <div class="transaction-time">
            {{ formatTime(transaction.createdAt) }}
          </div>
        </div>
      </div>
    </div>

    <div v-if="totalPages > 1" class="pagination">
      <button
        class="pagination-button"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        上一页
      </button>
      <span class="pagination-info">
        {{ currentPage }} / {{ totalPages }}
      </span>
      <button
        class="pagination-button"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        下一页
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { usePoints } from '~/composables/usePoints'
import { useAuth } from '~/composables/useAuth'

interface Props {
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  limit: 100
})

interface Transaction {
  id: string
  type: string
  amount: number
  balance: number
  reason: string
  createdAt: string
}

const currentFilter = ref('all')
const currentPage = ref(1)
const pageSize = 10

// 使用 composables
const { getPointsHistory } = usePoints()
const { isAuthenticated } = useAuth()

// 查询积分历史
const { result: historyResult, loading, error, refetch } = getPointsHistory(props.limit, 0)

const filterTypes = [
  { value: 'all', label: '全部' },
  { value: 'PURCHASE', label: '购买' },
  { value: 'SIGN_IN', label: '签到' },
  { value: 'INVITE', label: '邀请' },
  { value: 'RESOURCE_USE', label: '消费' }
]

// 计算属性
const transactions = computed(() => {
  return historyResult.value?.pointsTransactions || []
})

const filteredTransactions = computed(() => {
  if (currentFilter.value === 'all') {
    return transactions.value
  }
  return transactions.value.filter((t: any) => t.type === currentFilter.value)
})

const paginatedTransactions = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredTransactions.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredTransactions.value.length / pageSize)
})

const getTransactionTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    PURCHASE: '购买积分',
    SIGN_IN: '每日签到',
    INVITE: '邀请奖励',
    RESOURCE_USE: '资源消费',
    ADMIN_ADJUST: '管理员调整',
    REFUND: '退款',
    SYSTEM_CLEAR: '系统清零'
  }
  return labels[type] || type
}

const getTransactionIcon = (type: string) => {
  const icons: Record<string, any> = {
    PURCHASE: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z' })
    ]),
    SIGN_IN: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5' })
    ]),
    INVITE: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z' })
    ]),
    RESOURCE_USE: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3' })
    ])
  }
  return icons[type] || icons.PURCHASE
}

const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  
  return date.toLocaleDateString('zh-CN')
}

// 监听筛选条件变化，重置分页
watch(currentFilter, () => {
  currentPage.value = 1
})

// 暴露刷新方法
defineExpose({
  refetch
})
</script>

<style scoped>
.points-history {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.history-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.filter-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.filter-button {
  padding: 0.375rem 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  color: #6b7280;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-button:hover {
  border-color: #667eea;
  color: #667eea;
}

.filter-button.is-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: white;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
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

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.transaction-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: #f9fafb;
  transition: all 0.2s ease;
}

.transaction-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.transaction-icon {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  background: white;
}

.transaction-item.is-income .transaction-icon {
  color: #10b981;
}

.transaction-item.is-expense .transaction-icon {
  color: #ef4444;
}

.transaction-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.transaction-content {
  flex: 1;
  min-width: 0;
}

.transaction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.transaction-type {
  font-weight: 600;
  color: #111827;
}

.transaction-amount {
  font-weight: 700;
  font-size: 1.125rem;
}

.transaction-amount.is-positive {
  color: #10b981;
}

.transaction-amount.is-negative {
  color: #ef4444;
}

.transaction-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.transaction-time {
  font-size: 0.75rem;
  color: #9ca3af;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.pagination-button {
  padding: 0.5rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  color: #374151;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-button:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 0.875rem;
  color: #6b7280;
}
</style>
