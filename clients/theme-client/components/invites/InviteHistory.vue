<template>
  <div class="invite-history">
    <div class="history-header">
      <h3 class="history-title">邀请记录</h3>
      <div class="stats-summary">
        <div class="stat-item">
          <span class="stat-value">{{ totalInvites }}</span>
          <span class="stat-label">总邀请</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ registeredCount }}</span>
          <span class="stat-label">已注册</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ paidCount }}</span>
          <span class="stat-label">已付费</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ totalRewards }}</span>
          <span class="stat-label">总奖励</span>
        </div>
      </div>
    </div>

    <div class="filter-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-button"
        :class="{ 'is-active': currentTab === tab.value }"
        @click="currentTab = tab.value"
      >
        {{ tab.label }}
        <span v-if="tab.count" class="tab-count">{{ tab.count }}</span>
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else-if="filteredRecords.length === 0" class="empty-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
      <p class="empty-message">{{ emptyMessage }}</p>
    </div>

    <div v-else class="records-list">
      <div
        v-for="record in paginatedRecords"
        :key="record.id"
        class="record-item"
        :class="`status-${record.status.toLowerCase()}`"
      >
        <div class="record-avatar">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        </div>
        
        <div class="record-content">
          <div class="record-header">
            <span class="record-name">{{ record.inviteeName || '用户' + record.id.slice(0, 6) }}</span>
            <span class="record-status" :class="`status-${record.status.toLowerCase()}`">
              {{ getStatusLabel(record.status) }}
            </span>
          </div>
          
          <div class="record-details">
            <span class="record-time">{{ formatTime(record.createdAt) }}</span>
            <span v-if="record.rewardPoints > 0" class="record-reward">
              +{{ record.rewardPoints }} 积分
            </span>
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
import { ref, computed, onMounted, watch } from 'vue'
import { useInvites, type InviteRecord } from '~/composables/useInvites'

interface Props {
  userId?: string
  inviteInfo?: any
}

const props = defineProps<Props>()

const { 
  getInviteRecords, 
  getInviteStatusLabel, 
  calculateConversionRate, 
  calculatePaymentRate 
} = useInvites()

// 获取邀请记录
const { records, loading, error, refetch } = getInviteRecords(100, 0) // 获取更多记录用于前端分页

const currentTab = ref('all')
const currentPage = ref(1)
const pageSize = 10

// 统计数据
const totalInvites = computed(() => records.value?.length || 0)
const registeredCount = computed(() => 
  records.value?.filter((r: any) => r.status === 'REGISTERED' || r.status === 'PAID').length || 0
)
const paidCount = computed(() => 
  records.value?.filter((r: any) => r.status === 'PAID').length || 0
)
const totalRewards = computed(() => 
  records.value?.reduce((sum: number, r: any) => sum + r.rewardPoints, 0) || 0
)

// 转化率
const conversionRate = computed(() => 
  calculateConversionRate(registeredCount.value, totalInvites.value)
)
const paymentRate = computed(() => 
  calculatePaymentRate(paidCount.value, registeredCount.value)
)

const tabs = computed(() => [
  { value: 'all', label: '全部', count: records.value?.length || 0 },
  { 
    value: 'PENDING', 
    label: '待注册', 
    count: records.value?.filter((r: any) => r.status === 'PENDING').length || 0 
  },
  { 
    value: 'REGISTERED', 
    label: '已注册', 
    count: records.value?.filter((r: any) => r.status === 'REGISTERED').length || 0 
  },
  { 
    value: 'PAID', 
    label: '已付费', 
    count: records.value?.filter((r: any) => r.status === 'PAID').length || 0 
  }
])

const filteredRecords = computed(() => {
  if (!records.value) return []
  
  if (currentTab.value === 'all') {
    return records.value
  }
  return records.value.filter((r: any) => r.status === currentTab.value)
})

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredRecords.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredRecords.value.length / pageSize)
})

const emptyMessage = computed(() => {
  if (currentTab.value === 'all') {
    return '还没有邀请记录'
  }
  return '该状态下暂无记录'
})

const getStatusLabel = (status: string) => {
  return getInviteStatusLabel(status)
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

// 监听 tab 变化重置页码
watch(currentTab, () => {
  currentPage.value = 1
})

// 刷新数据
const refreshData = () => {
  refetch()
}

onMounted(() => {
  // 数据会通过 useQuery 自动加载
})
</script>

<style scoped>
.invite-history {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.history-header {
  margin-bottom: 1.5rem;
}

.history-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 1rem 0;
}

.stats-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  padding: 1rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  border-radius: 0.75rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.filter-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
  overflow-x: auto;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

.tab-count {
  padding: 0.125rem 0.5rem;
  background: #e5e7eb;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.tab-button.is-active .tab-count {
  background: #667eea;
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

.empty-message {
  font-size: 1rem;
  margin: 0;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.record-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: #f9fafb;
  transition: all 0.2s ease;
}

.record-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.record-avatar {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  color: white;
  flex-shrink: 0;
}

.record-avatar svg {
  width: 1.5rem;
  height: 1.5rem;
}

.record-content {
  flex: 1;
  min-width: 0;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.record-name {
  font-weight: 600;
  color: #111827;
}

.record-status {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.record-status.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.record-status.status-registered {
  background: #dbeafe;
  color: #1e40af;
}

.record-status.status-paid {
  background: #d1fae5;
  color: #065f46;
}

.record-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #6b7280;
}

.record-reward {
  font-weight: 600;
  color: #10b981;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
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
