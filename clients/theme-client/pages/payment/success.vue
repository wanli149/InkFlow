<template>
  <div class="payment-result-page">
    <div class="puyu-content">
      <div class="result-card puyu-card">
        <div class="result-icon success">✓</div>
        <h1 class="result-title">支付成功！</h1>
        <p class="result-description">
          恭喜您成功订阅，现在可以访问所有付费内容了
        </p>
        
        <div class="result-info">
          <div class="info-item">
            <span class="info-label">订单号：</span>
            <span class="info-value">{{ orderId }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">支付金额：</span>
            <span class="info-value">¥{{ amount }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">订阅时间：</span>
            <span class="info-value">{{ formatDate(new Date()) }}</span>
          </div>
        </div>
        
        <div class="result-actions">
          <NuxtLink to="/" class="puyu-button">
            返回首页
          </NuxtLink>
          <NuxtLink to="/dashboard" class="puyu-button secondary">
            查看我的订阅
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  title: '支付成功',
});

const route = useRoute();
const { user } = useAuth();

const orderId = computed(() => route.query['orderId'] as string || '');
const amount = computed(() => route.query['amount'] as string || '0');

// 刷新订阅状态
onMounted(async () => {
  if (user.value?.id) {
    // TODO: 实现订阅状态刷新
    console.log('刷新订阅状态');
  }
});

const formatDate = (date: Date) => {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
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
  
  &.success {
    background-color: #10b981;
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

.result-info {
  background-color: #f9f9f9;
  border-radius: var(--puyu-border-radius);
  padding: 1.5rem;
  margin-bottom: 2rem;
  text-align: left;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e5e5;
  
  &:last-child {
    border-bottom: none;
  }
  
  .info-label {
    color: #666;
    font-size: 0.9375rem;
  }
  
  .info-value {
    color: var(--puyu-heading-text);
    font-weight: 500;
    font-size: 0.9375rem;
  }
}

.result-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}
</style>
