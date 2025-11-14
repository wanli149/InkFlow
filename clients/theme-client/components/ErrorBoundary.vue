<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-content">
      <div class="error-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      </div>
      
      <h3 class="error-title">{{ title }}</h3>
      <p class="error-message">{{ message }}</p>
      
      <div v-if="showDetails && errorDetails" class="error-details">
        <details>
          <summary>错误详情</summary>
          <pre>{{ errorDetails }}</pre>
        </details>
      </div>
      
      <div class="error-actions">
        <button v-if="showRetry" @click="handleRetry" class="btn-retry">
          重试
        </button>
        <button v-if="showReset" @click="handleReset" class="btn-reset">
          重置
        </button>
      </div>
    </div>
  </div>
  
  <slot v-else></slot>
</template>

<script setup lang="ts">
import { ref, onErrorCaptured, provide } from 'vue';

interface Props {
  /** 错误标题 */
  title?: string;
  /** 错误消息 */
  message?: string;
  /** 是否显示错误详情 */
  showDetails?: boolean;
  /** 是否显示重试按钮 */
  showRetry?: boolean;
  /** 是否显示重置按钮 */
  showReset?: boolean;
  /** 错误回调 */
  onError?: (error: Error, instance: any, info: string) => void;
  /** 重试回调 */
  onRetry?: () => void;
  /** 重置回调 */
  onReset?: () => void;
}

const props = withDefaults(defineProps<Props>(), {
  title: '出错了',
  message: '内容加载失败，请稍后重试',
  showDetails: false,
  showRetry: true,
  showReset: false,
});

const emit = defineEmits<{
  error: [error: Error, instance: any, info: string];
  retry: [];
  reset: [];
}>();

const hasError = ref(false);
const errorDetails = ref<string>('');

// 捕获子组件错误
onErrorCaptured((error: Error, instance: any, info: string) => {
  hasError.value = true;
  errorDetails.value = `${error.message}\n\nStack: ${error.stack}\n\nInfo: ${info}`;
  
  // 触发错误回调
  if (props.onError) {
    props.onError(error, instance, info);
  }
  
  emit('error', error, instance, info);
  
  // 阻止错误继续向上传播
  return false;
});

// 提供错误边界上下文
provide('errorBoundary', {
  reportError: (error: Error) => {
    hasError.value = true;
    errorDetails.value = `${error.message}\n\nStack: ${error.stack}`;
  },
});

const handleRetry = () => {
  hasError.value = false;
  errorDetails.value = '';
  
  if (props.onRetry) {
    props.onRetry();
  }
  
  emit('retry');
};

const handleReset = () => {
  hasError.value = false;
  errorDetails.value = '';
  
  if (props.onReset) {
    props.onReset();
  }
  
  emit('reset');
};
</script>

<style scoped lang="scss">
.error-boundary {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.error-content {
  max-width: 500px;
  text-align: center;
}

.error-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1.5rem;
  color: #dc2626;
  
  svg {
    width: 100%;
    height: 100%;
  }
}

.error-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.error-message {
  font-size: 1rem;
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.error-details {
  margin-bottom: 1.5rem;
  text-align: left;
  
  details {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 1rem;
    
    summary {
      cursor: pointer;
      font-weight: 500;
      color: #374151;
      user-select: none;
      
      &:hover {
        color: #1f2937;
      }
    }
    
    pre {
      margin-top: 1rem;
      padding: 1rem;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      font-size: 0.875rem;
      color: #dc2626;
      overflow-x: auto;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
  }
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-retry,
.btn-reset {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
}

.btn-retry {
  background: var(--puyu-primary-color, #3b82f6);
  color: white;
  
  &:hover {
    background: var(--puyu-primary-hover, #2563eb);
  }
}

.btn-reset {
  background: #f3f4f6;
  color: #374151;
  
  &:hover {
    background: #e5e7eb;
  }
}

// 暗色模式支持
@media (prefers-color-scheme: dark) {
  .error-title {
    color: #f9fafb;
  }
  
  .error-message {
    color: #d1d5db;
  }
  
  .error-details {
    details {
      background: #1f2937;
      border-color: #374151;
      
      summary {
        color: #d1d5db;
        
        &:hover {
          color: #f9fafb;
        }
      }
      
      pre {
        background: #111827;
        border-color: #374151;
        color: #ef4444;
      }
    }
  }
  
  .btn-reset {
    background: #374151;
    color: #d1d5db;
    
    &:hover {
      background: #4b5563;
    }
  }
}
</style>
