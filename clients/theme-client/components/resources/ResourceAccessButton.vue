<template>
  <button
    class="resource-access-button"
    :class="[sizeClass, statusClass]"
    :disabled="isDisabled"
    @click="handleClick"
  >
    <span v-if="loading" class="loading-spinner"></span>
    <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon">
      <path v-if="isPurchased" stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      <path v-else stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
    <span class="button-text">{{ buttonText }}</span>
  </button>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useResources, type Resource } from '~/composables/useResources'

interface Props {
  resource: Resource
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium'
})

const emit = defineEmits<{
  access: [resourceId: string]
}>()

const { checkAccessPermission, loading } = useResources()

const isPurchased = ref(false)
const canAccess = ref(true)
const accessPermission = ref<any>(null)

const sizeClass = computed(() => `button--${props.size}`)

const statusClass = computed(() => {
  if (isPurchased.value) return 'button--purchased'
  if (props.resource.isFree) return 'button--free'
  return 'button--paid'
})

const isDisabled = computed(() => {
  return loading.value || props.resource.linkStatus !== 'ACTIVE' || !canAccess.value
})

const buttonText = computed(() => {
  if (loading.value) return '检查中...'
  if (props.resource.linkStatus !== 'ACTIVE') return '链接失效'
  if (!canAccess.value) return '今日限额已达'
  if (isPurchased.value) return '查看链接'
  if (props.resource.isFree) return '免费获取'
  return '获取链接'
})

const handleClick = async () => {
  if (isDisabled.value) return
  
  // 如果还没有检查过权限，先检查
  if (!accessPermission.value) {
    await checkPermission()
  }
  
  emit('access', props.resource.id)
}

const checkPermission = async () => {
  const permission = await checkAccessPermission(props.resource.id)
  if (permission) {
    accessPermission.value = permission
    isPurchased.value = permission.hasPurchased
    canAccess.value = permission.canAccess && !permission.dailyLimitReached
  }
}

// 组件挂载时检查权限
onMounted(() => {
  checkPermission()
})
</script>

<style scoped>
.resource-access-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.resource-access-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Sizes */
.button--small {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}

.button--small .icon {
  width: 1rem;
  height: 1rem;
}

.button--medium {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}

.button--medium .icon {
  width: 1.25rem;
  height: 1.25rem;
}

.button--large {
  padding: 0.75rem 1.5rem;
  font-size: 1.125rem;
}

.button--large .icon {
  width: 1.5rem;
  height: 1.5rem;
}

/* Status */
.button--free {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.button--free:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.button--paid {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.button--paid:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.button--purchased {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.button--purchased:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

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
</style>
