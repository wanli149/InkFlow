<template>
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="visible"
        class="toast-container"
        :class="[`toast--${type}`, positionClass]"
        role="alert"
        @click="close"
      >
        <div class="toast-icon">
          <!-- Success -->
          <svg v-if="type === 'success'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          
          <!-- Error -->
          <svg v-else-if="type === 'error'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          
          <!-- Warning -->
          <svg v-else-if="type === 'warning'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          
          <!-- Info -->
          <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
        </div>
        
        <div class="toast-content">
          <div v-if="title" class="toast-title">{{ title }}</div>
          <div class="toast-message">{{ message }}</div>
        </div>
        
        <button
          v-if="closable"
          class="toast-close"
          @click.stop="close"
          aria-label="关闭"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

interface Props {
  message: string
  title?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  position?: 'top' | 'top-right' | 'top-left' | 'bottom' | 'bottom-right' | 'bottom-left'
  closable?: boolean
  modelValue?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  duration: 3000,
  position: 'top-right',
  closable: true,
  modelValue: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const visible = ref(props.modelValue)
let timer: NodeJS.Timeout | null = null

const positionClass = computed(() => `toast--${props.position}`)

const close = () => {
  visible.value = false
  emit('update:modelValue', false)
  emit('close')
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

watch(() => props.modelValue, (newValue) => {
  visible.value = newValue
  if (newValue && props.duration > 0) {
    startTimer()
  }
})

const startTimer = () => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    close()
  }, props.duration)
}

onMounted(() => {
  if (visible.value && props.duration > 0) {
    startTimer()
  }
})
</script>

<style scoped>
.toast-container {
  position: fixed;
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  min-width: 300px;
  max-width: 500px;
  padding: 1rem 1.25rem;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toast-container:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15), 0 5px 10px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

/* Positions */
.toast--top {
  top: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
}

.toast--top-right {
  top: 1.5rem;
  right: 1.5rem;
}

.toast--top-left {
  top: 1.5rem;
  left: 1.5rem;
}

.toast--bottom {
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
}

.toast--bottom-right {
  bottom: 1.5rem;
  right: 1.5rem;
}

.toast--bottom-left {
  bottom: 1.5rem;
  left: 1.5rem;
}

/* Types */
.toast--success {
  border-left: 4px solid #10b981;
}

.toast--success .toast-icon {
  color: #10b981;
}

.toast--error {
  border-left: 4px solid #ef4444;
}

.toast--error .toast-icon {
  color: #ef4444;
}

.toast--warning {
  border-left: 4px solid #f59e0b;
}

.toast--warning .toast-icon {
  color: #f59e0b;
}

.toast--info {
  border-left: 4px solid #3b82f6;
}

.toast--info .toast-icon {
  color: #3b82f6;
}

/* Icon */
.toast-icon {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
}

/* Content */
.toast-content {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-weight: 600;
  font-size: 0.9375rem;
  color: #111827;
  margin-bottom: 0.25rem;
}

.toast-message {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
}

/* Close button */
.toast-close {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  padding: 0;
  border: none;
  background: none;
  color: #9ca3af;
  cursor: pointer;
  transition: color 0.2s ease;
}

.toast-close:hover {
  color: #4b5563;
}

.toast-close svg {
  width: 100%;
  height: 100%;
}

/* Animations */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-1rem) scale(0.95);
}

.toast--top-right.toast-enter-from,
.toast--bottom-right.toast-enter-from {
  transform: translateX(1rem) scale(0.95);
}

.toast--top-left.toast-enter-from,
.toast--bottom-left.toast-enter-from {
  transform: translateX(-1rem) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* Responsive */
@media (max-width: 640px) {
  .toast-container {
    min-width: auto;
    max-width: calc(100vw - 2rem);
    left: 1rem !important;
    right: 1rem !important;
    transform: none !important;
  }
  
  .toast--top {
    top: 1rem;
  }
  
  .toast--bottom {
    bottom: 1rem;
  }
}
</style>
