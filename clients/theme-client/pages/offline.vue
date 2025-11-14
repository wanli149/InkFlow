<template>
  <div class="offline-page">
    <div class="offline-content">
      <div class="offline-icon">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
        </svg>
      </div>
      
      <h1 class="offline-title">您当前处于离线状态</h1>
      
      <p class="offline-description">
        无法连接到网络。请检查您的网络连接后重试。
      </p>
      
      <div class="offline-actions">
        <button @click="retry" class="puyu-button primary">
          重试连接
        </button>
        
        <NuxtLink to="/" class="puyu-button secondary">
          返回首页
        </NuxtLink>
      </div>
      
      <div class="offline-tips">
        <h3>提示：</h3>
        <ul>
          <li>检查您的 WiFi 或移动数据连接</li>
          <li>尝试刷新页面</li>
          <li>某些已缓存的页面可能仍然可以访问</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
});

useHead({
  title: '离线 - InkFlow',
});

const retry = () => {
  window.location.reload();
};
</script>

<style scoped lang="scss">
.offline-page {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.offline-content {
  max-width: 500px;
  text-align: center;
}

.offline-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 5rem;
  height: 5rem;
  background: rgba(220, 38, 38, 0.1);
  border-radius: 50%;
  margin-bottom: 2rem;
  
  svg {
    width: 3rem;
    height: 3rem;
    color: #dc2626;
  }
}

.offline-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--puyu-heading-text);
  margin: 0 0 1rem 0;
}

.offline-description {
  font-size: 1.125rem;
  color: #666;
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.offline-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.offline-tips {
  text-align: left;
  padding: 1.5rem;
  background: rgba(58, 95, 91, 0.05);
  border-radius: var(--puyu-border-radius);
  
  h3 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 1rem 0;
    color: var(--puyu-heading-text);
  }
  
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    
    li {
      padding: 0.5rem 0;
      color: #666;
      font-size: 0.9375rem;
      
      &::before {
        content: '•';
        color: var(--puyu-accent-color);
        font-weight: bold;
        display: inline-block;
        width: 1em;
        margin-left: -1em;
      }
    }
  }
}
</style>
