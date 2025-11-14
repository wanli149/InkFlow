<template>
  <div class="widget widget-email-subscription">
    <h3 class="widget-title">{{ settings.title || '订阅更新' }}</h3>
    
    <p class="subscription-description">
      {{ settings.description || '订阅邮件通知，第一时间获取最新内容' }}
    </p>
    
    <form @submit.prevent="handleSubmit" class="subscription-form">
      <input
        v-model="email"
        type="email"
        required
        placeholder="输入您的邮箱"
        class="email-input"
      />
      <button type="submit" class="puyu-button" :disabled="submitting">
        {{ submitting ? '订阅中...' : '订阅' }}
      </button>
    </form>
    
    <div v-if="success" class="success-message">
      ✓ 订阅成功！
    </div>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  settings: {
    title?: string;
    description?: string;
  };
}

defineProps<Props>();

const email = ref('');
const submitting = ref(false);
const success = ref(false);
const error = ref('');

const handleSubmit = async () => {
  submitting.value = true;
  success.value = false;
  error.value = '';
  
  try {
    // TODO: 实现邮件订阅功能
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    success.value = true;
    email.value = '';
    
    setTimeout(() => {
      success.value = false;
    }, 3000);
  } catch (err: any) {
    error.value = err.message || '订阅失败，请重试';
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped lang="scss">
.widget-email-subscription {
  // Widget 基础样式继承
}

.subscription-description {
  font-size: 0.875rem;
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.subscription-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.email-input {
  padding: 0.75rem 1rem;
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  font-size: 0.9375rem;
  font-family: var(--puyu-font-stack);
  
  &:focus {
    outline: none;
    border-color: var(--puyu-accent-color);
  }
}

.success-message {
  margin-top: 0.75rem;
  padding: 0.75rem;
  background-color: #d1fae5;
  color: #065f46;
  border-radius: var(--puyu-border-radius);
  font-size: 0.875rem;
  text-align: center;
}

.error-message {
  margin-top: 0.75rem;
  padding: 0.75rem;
  background-color: #fee;
  color: #c00;
  border-radius: var(--puyu-border-radius);
  font-size: 0.875rem;
  text-align: center;
}
</style>
