<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-code">
        {{ error.statusCode || 500 }}
      </div>
      
      <h1 class="error-title">
        {{ errorTitle }}
      </h1>
      
      <p class="error-message">
        {{ errorMessage }}
      </p>

      <div class="error-actions">
        <NuxtLink to="/" class="home-button">
          返回首页
        </NuxtLink>
        <button @click="handleBack" class="back-button">
          返回上一页
        </button>
      </div>

      <!-- 装饰性插图 -->
      <div class="error-illustration">
        <svg v-if="error.statusCode === 404" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface ErrorProps {
  error: {
    statusCode?: number;
    statusMessage?: string;
    message?: string;
  };
}

const props = defineProps<ErrorProps>();

const errorTitle = computed(() => {
  switch (props.error.statusCode) {
    case 404:
      return '页面未找到';
    case 403:
      return '访问被拒绝';
    case 500:
      return '服务器错误';
    default:
      return '出错了';
  }
});

const errorMessage = computed(() => {
  switch (props.error.statusCode) {
    case 404:
      return '抱歉，您访问的页面不存在或已被删除';
    case 403:
      return '您没有权限访问此页面';
    case 500:
      return '服务器遇到了一些问题，请稍后再试';
    default:
      return props.error.message || props.error.statusMessage || '发生了未知错误';
  }
});

const handleBack = () => {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    navigateTo('/');
  }
};

// 设置页面标题
useHead({
  title: computed(() => `${props.error.statusCode || '错误'} - ${errorTitle.value}`),
});
</script>

<style scoped lang="scss">
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: linear-gradient(135deg, #f8f7f2 0%, #ffffff 100%);
}

.error-container {
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.error-code {
  font-size: 8rem;
  font-weight: 700;
  color: var(--accent-color, #3A5F5B);
  line-height: 1;
  margin-bottom: 1rem;
  opacity: 0.2;
  font-family: system-ui, -apple-system, sans-serif;

  @media (max-width: 640px) {
    font-size: 6rem;
  }
}

.error-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;

  @media (max-width: 640px) {
    font-size: 1.5rem;
  }
}

.error-message {
  font-size: 1.125rem;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 2rem;

  @media (max-width: 640px) {
    font-size: 1rem;
  }
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 3rem;
}

.home-button,
.back-button {
  padding: 0.875rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
}

.home-button {
  background: var(--accent-color, #3A5F5B);
  color: white;
  border: none;

  &:hover {
    background: var(--accent-color-dark, #2d4a47);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.3);
  }
}

.back-button {
  background: white;
  color: var(--accent-color, #3A5F5B);
  border: 2px solid var(--accent-color, #3A5F5B);

  &:hover {
    background: var(--accent-color, #3A5F5B);
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.2);
  }
}

.error-illustration {
  width: 200px;
  height: 200px;
  margin: 0 auto;
  color: var(--accent-color, #3A5F5B);
  opacity: 0.3;

  svg {
    width: 100%;
    height: 100%;
  }

  @media (max-width: 640px) {
    width: 150px;
    height: 150px;
  }
}
</style>
