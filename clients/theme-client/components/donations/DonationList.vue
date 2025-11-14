<template>
  <div class="donation-list">
    <div class="list-header">
      <h3 class="list-title">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
        打赏记录
      </h3>
      <div v-if="stats" class="list-stats">
        <span class="stats-text">
          共 {{ stats.totalCount }} 人打赏 ¥{{ formatAmount(stats.totalAmount) }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="error-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
      <p class="error-message">加载失败，请重试</p>
      <button class="retry-button" @click="refreshData">重新加载</button>
    </div>

    <div v-else-if="donations.length === 0" class="empty-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
      <p class="empty-message">还没有人打赏，成为第一个支持者吧！</p>
    </div>

    <div v-else class="donations-container">
      <div
        v-for="donation in displayedDonations"
        :key="donation.id"
        class="donation-item"
      >
        <div class="donation-avatar">
          <div 
            v-if="!donation.isAnonymous && donation.userAvatar"
            class="avatar-image"
            :style="{ backgroundImage: `url(${donation.userAvatar})` }"
          ></div>
          <div 
            v-else
            class="avatar-placeholder"
            :style="{ backgroundColor: getAvatarColor(donation) }"
          >
            {{ getAvatarText(donation) }}
          </div>
        </div>
        
        <div class="donation-content">
          <div class="donation-header">
            <span class="donation-user">
              {{ donation.isAnonymous ? '匿名用户' : (donation.userName || '用户') }}
            </span>
            <span class="donation-amount">¥{{ donation.amount }}</span>
          </div>
          
          <div v-if="donation.message" class="donation-message">
            {{ donation.message }}
          </div>
          
          <div class="donation-time">
            {{ formatTime(donation.createdAt) }}
          </div>
        </div>
      </div>

      <div v-if="hasMore" class="load-more-section">
        <button 
          class="load-more-button"
          :disabled="loadingMore"
          @click="loadMore"
        >
          <span v-if="loadingMore" class="loading-spinner"></span>
          <span v-else>加载更多</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useDonations, type Donation, type DonationStats } from '~/composables/useDonations'

interface Props {
  postId: string
  limit?: number
  showStats?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  limit: 20,
  showStats: true
})

const { 
  getPostDonations, 
  getDonationStats,
  formatAmount, 
  formatTime, 
  getAvatarPlaceholder 
} = useDonations()

// 获取打赏记录和统计
const { donations, loading, error, refetch } = getPostDonations(props.postId, props.limit, 0)
const { stats } = props.showStats ? getDonationStats(props.postId) : { stats: ref(null) }

const loadingMore = ref(false)
const currentOffset = ref(0)

// 显示的打赏记录
const displayedDonations = computed(() => donations.value || [])

// 是否还有更多数据
const hasMore = computed(() => {
  return displayedDonations.value.length >= props.limit
})

// 获取头像颜色
const getAvatarColor = (donation: Donation): string => {
  const userName = donation.isAnonymous ? 'Anonymous' : (donation.userName || 'User')
  return getAvatarPlaceholder(userName)
}

// 获取头像文字
const getAvatarText = (donation: Donation): string => {
  if (donation.isAnonymous) return '匿'
  const userName = donation.userName || 'U'
  return userName.charAt(0).toUpperCase()
}

// 加载更多
const loadMore = async () => {
  if (loadingMore.value) return
  
  loadingMore.value = true
  currentOffset.value += props.limit
  
  // 这里应该调用 API 加载更多数据
  // 由于当前的 useQuery 不支持追加数据，这里先模拟
  setTimeout(() => {
    loadingMore.value = false
  }, 1000)
}

// 刷新数据
const refreshData = () => {
  currentOffset.value = 0
  refetch()
}

onMounted(() => {
  // 数据会通过 useQuery 自动加载
})
</script>

<style scoped>
.donation-list {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.list-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.list-title svg {
  width: 1.25rem;
  height: 1.25rem;
  color: #f59e0b;
}

.list-stats {
  font-size: 0.875rem;
  color: #6b7280;
}

.loading-state,
.empty-state,
.error-state {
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
  border-top-color: #fbbf24;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon,
.error-icon {
  width: 4rem;
  height: 4rem;
  color: #d1d5db;
  margin-bottom: 1rem;
}

.error-icon {
  color: #ef4444;
}

.empty-message,
.error-message {
  font-size: 1rem;
  margin: 0 0 1rem 0;
}

.retry-button {
  padding: 0.5rem 1rem;
  border: 1px solid #fbbf24;
  border-radius: 0.5rem;
  background: white;
  color: #fbbf24;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-button:hover {
  background: #fbbf24;
  color: white;
}

.donations-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.donation-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.donation-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.donation-avatar {
  flex-shrink: 0;
}

.avatar-image,
.avatar-placeholder {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
}

.avatar-image {
  background-size: cover;
  background-position: center;
}

.donation-content {
  flex: 1;
  min-width: 0;
}

.donation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.donation-user {
  font-weight: 600;
  color: #111827;
}

.donation-amount {
  font-weight: 700;
  color: #f59e0b;
  font-size: 1.125rem;
}

.donation-message {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin-bottom: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: white;
  border-radius: 0.5rem;
  border-left: 3px solid #fbbf24;
}

.donation-time {
  font-size: 0.75rem;
  color: #9ca3af;
}

.load-more-section {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.load-more-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 1px solid #fbbf24;
  border-radius: 0.5rem;
  background: white;
  color: #fbbf24;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.load-more-button:hover:not(:disabled) {
  background: #fbbf24;
  color: white;
}

.load-more-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid #e5e7eb;
  border-top-color: #fbbf24;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
</style>