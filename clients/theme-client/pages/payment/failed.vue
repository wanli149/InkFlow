<template>
  <div class="payment-result-page">
    <div class="puyu-content">
      <div class="result-card puyu-card">
        <div class="result-icon failed">✕</div>
        <h1 class="result-title">支付失败</h1>
        <p class="result-description">
          {{ errorMessage || '支付过程中出现问题，请重试' }}
        </p>
        
        <div class="result-actions">
          <NuxtLink to="/subscribe" class="puyu-button">
            重新订阅
          </NuxtLink>
          <NuxtLink to="/" class="puyu-button secondary">
            返回首页
          </NuxtLink>
        </div>
        
        <div class="help-text">
          <p>如果问题持续存在，请联系客服获取帮助</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';

definePageMeta({
  title: '支付失败',
});

const route = useRoute();
const errorMessage = computed(() => route.query['error'] as string || '');
</script>

<style scoped lang="scss">
.payment-result-page {
  padding: 4rem 0;
  min-height: 60vh;
  display: flex;
  align-items: center;
}

.result-card {
  max-width: 600px;
  margin: 0 auto;
  padding: 3rem;
  text-align: center;
}

.result-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: bold;
  
  &.failed {
    background-color: #ef4444;
    color: white;
  }
}

.result-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  color: var(--puyu-heading-text);
}

.result-description {
  font-size: 1.125rem;
  color: #666;
  margin: 0 0 2rem 0;
}

.result-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
}

.help-text {
  padding-top: 2rem;
  border-top: 1px solid var(--puyu-border-color);
  
  p {
    font-size: 0.875rem;
    color: #999;
    margin: 0;
  }
}
</style>
