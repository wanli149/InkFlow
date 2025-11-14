<template>
  <button
    class="sign-in-button"
    :class="[sizeClass, variantClass, { 'is-signed': isSigned, 'is-loading': isLoading, 'is-not-authenticated': !isAuthenticated }]"
    :disabled="isSigned || isLoading"
    @click="handleSignIn"
  >
    <span v-if="isLoading" class="loading-spinner"></span>
    <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon">
      <path v-if="isSigned" stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      <path v-else stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
    <span class="button-text">
      {{ buttonText }}
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSignIn } from '~/composables/useSignIn'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'

interface Props {
  size?: 'small' | 'medium' | 'large'
  variant?: 'primary' | 'secondary' | 'outline'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  variant: 'primary'
})

const emit = defineEmits<{
  'signed-in': [result: { pointsEarned: number; consecutiveDays: number; totalPoints: number }]
}>()

// 使用 composables
const { canSignIn, consecutiveDays, signInLoading, performSignIn } = useSignIn()
const { isAuthenticated } = useAuth()
const { showToast } = useToast()

// 计算属性
const sizeClass = computed(() => `sign-in-button--${props.size}`)
const variantClass = computed(() => `sign-in-button--${props.variant}`)

const isSigned = computed(() => !canSignIn.value && isAuthenticated.value)
const isLoading = computed(() => signInLoading.value)

const buttonText = computed(() => {
  if (!isAuthenticated.value) return '请先登录'
  if (isLoading.value) return '签到中...'
  if (isSigned.value) return '今日已签到'
  return '每日签到'
})

// 处理签到
const handleSignIn = async () => {
  if (!isAuthenticated.value) {
    showToast('请先登录后再签到', 'warning', 3000)
    return
  }
  
  if (isSigned.value || isLoading.value) return
  
  const result = await performSignIn()
  
  if (result.success) {
    showToast(result.message, 'success', 3000)
    
    // 触发事件通知父组件
    emit('signed-in', {
      pointsEarned: result.pointsEarned!,
      consecutiveDays: result.consecutiveDays!,
      totalPoints: result.totalPoints!
    })
  } else {
    showToast(result.message, 'error', 3000)
  }
}
</script>

<style scoped>
.sign-in-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.sign-in-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* Sizes */
.sign-in-button--small {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}

.sign-in-button--small .icon {
  width: 1rem;
  height: 1rem;
}

.sign-in-button--medium {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}

.sign-in-button--medium .icon {
  width: 1.25rem;
  height: 1.25rem;
}

.sign-in-button--large {
  padding: 0.75rem 1.5rem;
  font-size: 1.125rem;
}

.sign-in-button--large .icon {
  width: 1.5rem;
  height: 1.5rem;
}

/* Variants */
.sign-in-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.sign-in-button--primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.sign-in-button--secondary {
  background: #f3f4f6;
  color: #374151;
}

.sign-in-button--secondary:hover:not(:disabled) {
  background: #e5e7eb;
}

.sign-in-button--outline {
  background: transparent;
  border: 2px solid #667eea;
  color: #667eea;
}

.sign-in-button--outline:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

/* States */
.sign-in-button.is-signed {
  background: #10b981;
  color: white;
}

.sign-in-button.is-loading {
  pointer-events: none;
}

.sign-in-button.is-not-authenticated {
  background: #6b7280;
  color: white;
}

.sign-in-button.is-not-authenticated:hover:not(:disabled) {
  background: #4b5563;
  transform: translateY(-1px);
}

/* Loading spinner */
.loading-spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.icon {
  flex-shrink: 0;
}

.button-text {
  white-space: nowrap;
}
</style>
