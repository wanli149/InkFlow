<template>
  <NuxtLink 
    v-if="isAuthenticated"
    to="/user/points" 
    class="points-display" 
    :class="[sizeClass, { 'is-loading': loading, 'is-clickable': clickable }]"
    :title="`当前积分: ${formattedPoints}${showTotal ? ` | 累计: ${formattedTotal}` : ''}`"
  >
    <!-- 加载状态 -->
    <div v-if="loading" class="points-icon loading-spinner">
      <svg class="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>
    
    <!-- 正常状态 -->
    <div v-else class="points-icon">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    
    <div class="points-content">
      <div class="points-value">
        {{ loading ? '...' : formattedPoints }}
      </div>
      <div v-if="showTotal && totalPoints && !loading" class="points-total">
        累计: {{ formattedTotal }}
      </div>
    </div>
    
    <!-- 悬停提示 -->
    <div class="points-tooltip">
      点击查看积分详情
    </div>
  </NuxtLink>
  
  <!-- 未登录状态 -->
  <NuxtLink 
    v-else
    to="/login" 
    class="points-display points-display--login" 
    :class="[sizeClass, { 'is-clickable': clickable }]"
    title="登录查看积分"
  >
    <div class="points-icon">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    </div>
    
    <div class="points-content">
      <div class="points-value">
        登录
      </div>
    </div>
    
    <!-- 悬停提示 -->
    <div class="points-tooltip">
      点击登录查看积分
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePoints } from '~/composables/usePoints'
import { useAuth } from '~/composables/useAuth'

interface Props {
  showTotal?: boolean
  size?: 'small' | 'medium' | 'large'
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showTotal: false,
  size: 'medium',
  clickable: true
})

// 使用积分 composable
const { points, totalPoints, pointsLoading, refetchPoints } = usePoints()
const { isAuthenticated } = useAuth()

// 计算属性
const formattedPoints = computed(() => {
  return points.value.toLocaleString()
})

const formattedTotal = computed(() => {
  return totalPoints.value.toLocaleString()
})

const sizeClass = computed(() => {
  return `points-display--${props.size}`
})

const loading = computed(() => {
  return pointsLoading.value
})

// 暴露 refetch 方法供父组件调用
defineExpose({
  refetch: refetchPoints
})
</script>

<style scoped>
.points-display {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 9999px;
  color: white;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

/* 悬停效果 */
.points-display.is-clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.points-display.is-clickable:active {
  transform: translateY(0);
}

/* 加载状态 */
.points-display.is-loading {
  opacity: 0.8;
  cursor: wait;
}

.points-display.is-loading:hover {
  transform: none;
}

/* 尺寸变体 */
.points-display--small {
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
}

.points-display--small .points-icon svg {
  width: 1rem;
  height: 1rem;
}

.points-display--medium {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}

.points-display--medium .points-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.points-display--large {
  padding: 0.75rem 1.5rem;
  font-size: 1.25rem;
}

.points-display--large .points-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

/* 图标 */
.points-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.loading-spinner svg {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 内容 */
.points-content {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.points-value {
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.points-total {
  font-size: 0.75em;
  opacity: 0.9;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

/* 悬停提示 */
.points-tooltip {
  position: absolute;
  bottom: -2rem;
  left: 50%;
  transform: translateX(-50%) scale(0.9);
  padding: 0.375rem 0.75rem;
  background: rgba(0, 0, 0, 0.9);
  color: white;
  font-size: 0.75rem;
  border-radius: 0.375rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.2s ease;
  z-index: 100;
}

.points-display.is-clickable:hover .points-tooltip {
  opacity: 1;
  transform: translateX(-50%) scale(1);
}

/* 未登录状态 */
.points-display--login {
  background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
}

.points-display--login:hover {
  background: linear-gradient(135deg, #374151 0%, #1f2937 100%);
}

/* 响应式 */
@media (max-width: 640px) {
  .points-display--medium {
    padding: 0.375rem 0.875rem;
    font-size: 0.875rem;
  }
  
  .points-tooltip {
    display: none;
  }
}
</style>
