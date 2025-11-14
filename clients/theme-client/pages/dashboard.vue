<template>
  <div class="dashboard-page">
    <div class="puyu-content">
      <h1>我的账户</h1>
      
      <div class="dashboard-grid">
        <!-- 用户信息 -->
        <div class="dashboard-card puyu-card">
          <h2>个人信息</h2>
          <div class="user-info">
            <div class="info-item">
              <span class="label">用户名：</span>
              <span class="value">{{ user?.username }}</span>
            </div>
            <div class="info-item">
              <span class="label">邮箱：</span>
              <span class="value">{{ user?.email }}</span>
            </div>
            <div class="info-item">
              <span class="label">角色：</span>
              <span class="value">{{ user?.role }}</span>
            </div>
          </div>
        </div>
        
        <!-- 订阅状态 -->
        <div class="dashboard-card puyu-card">
          <h2>订阅状态</h2>
          
          <div v-if="isSubscribed" class="subscription-active">
            <div class="status-badge active">
              ✓ 订阅有效
            </div>
            
            <div class="subscription-info">
              <div class="info-item">
                <span class="label">当前计划：</span>
                <span class="value">{{ currentTier?.name }}</span>
              </div>
              <div class="info-item">
                <span class="label">等级：</span>
                <span class="value">Level {{ currentTier?.level }}</span>
              </div>
              <div class="info-item">
                <span class="label">到期时间：</span>
                <span class="value">{{ formatDate(subscription?.expiresAt || null) }}</span>
              </div>
            </div>
            
            <div class="subscription-actions">
              <NuxtLink to="/upgrade" class="puyu-button secondary">
                升级计划
              </NuxtLink>
              <button @click="cancelSubscription" class="puyu-button secondary">
                取消订阅
              </button>
            </div>
          </div>
          
          <div v-else class="subscription-inactive">
            <div class="status-badge inactive">
              未订阅
            </div>
            
            <p class="inactive-message">
              您当前没有有效的订阅，订阅后可以访问所有付费内容
            </p>
            
            <NuxtLink to="/subscribe" class="puyu-button">
              立即订阅
            </NuxtLink>
          </div>
        </div>
        
        <!-- 会员权益 -->
        <div v-if="isSubscribed" class="dashboard-card puyu-card">
          <h2>会员权益</h2>
          <div class="benefits-list">
            <div v-for="(feature, index) in currentTier?.features" :key="index" class="benefit-item">
              <span class="benefit-icon">✓</span>
              <span class="benefit-text">{{ feature }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import { useAuthStore } from '~/stores/auth';

definePageMeta({
  title: '我的账户',
  middleware: 'auth',
});

const authStore = useAuthStore();
const { user } = useAuth();

const isSubscribed = computed(() => authStore.subscription !== null);
const currentTier = computed(() => authStore.subscription?.currentTier || null);
const subscription = computed(() => authStore.subscription);

const formatDate = (date: string | null) => {
  if (!date) return '无';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const cancelSubscription = () => {
  if (confirm('确定要取消订阅吗？取消后将在到期时失效。')) {
    // TODO: 实现取消订阅功能
    alert('取消订阅功能待实现');
  }
};
</script>

<style scoped lang="scss">
.dashboard-page {
  padding: 2rem 0;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 2rem 0;
  color: var(--puyu-heading-text);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.dashboard-card {
  padding: 2rem;
  
  h2 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 1.5rem 0;
    color: var(--puyu-heading-text);
  }
}

.user-info,
.subscription-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
  
  .label {
    color: #666;
    font-size: 0.9375rem;
  }
  
  .value {
    color: var(--puyu-heading-text);
    font-weight: 500;
    font-size: 0.9375rem;
  }
}

.status-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  
  &.active {
    background-color: #10b981;
    color: white;
  }
  
  &.inactive {
    background-color: #e5e5e5;
    color: #666;
  }
}

.subscription-active {
  .subscription-info {
    margin-bottom: 1.5rem;
  }
}

.subscription-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.subscription-inactive {
  text-align: center;
  
  .inactive-message {
    font-size: 0.9375rem;
    color: #666;
    margin: 0 0 1.5rem 0;
    line-height: 1.6;
  }
}

.benefits-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
  
  .benefit-icon {
    color: var(--puyu-accent-color);
    font-weight: bold;
  }
  
  .benefit-text {
    color: #666;
    font-size: 0.9375rem;
  }
}
</style>
