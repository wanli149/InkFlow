<template>
  <div class="donations-page">
    <div class="page-header">
      <h1>我的打赏记录</h1>
    </div>

    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error.message }}</p>
    </div>

    <div v-else-if="donations.length === 0" class="empty-state">
      <div class="empty-icon">💰</div>
      <p>暂无打赏记录</p>
    </div>

    <div v-else class="donations-list">
      <div
        v-for="donation in donations"
        :key="donation.id"
        class="donation-item puyu-card"
      >
        <div class="donation-header">
          <span class="donation-amount">¥{{ donation.amount }}</span>
          <span class="donation-status" :class="`status-${donation.status.toLowerCase()}`">
            {{ getStatusText(donation.status) }}
          </span>
        </div>
        
        <div v-if="donation.message" class="donation-message">
          {{ donation.message }}
        </div>
        
        <div class="donation-meta">
          <span class="donation-method">
            {{ donation.paymentMethod === 'WECHAT_PAY' ? '微信支付' : '支付宝' }}
          </span>
          <span class="donation-date">{{ formatDate(donation.createdAt) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

definePageMeta({
  middleware: ['auth'],
});

const GET_MY_DONATIONS = gql`
  query GetMyDonations($limit: Int) {
    myDonations(limit: $limit) {
      id
      amount
      message
      status
      paymentMethod
      createdAt
    }
  }
`;

const { result, loading, error } = useQuery(GET_MY_DONATIONS, { limit: 50 });

const donations = computed(() => result.value?.myDonations || []);

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    PENDING: '待支付',
    PAID: '已支付',
    FAILED: '支付失败',
    REFUNDED: '已退款',
  };
  return statusMap[status] || status;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

useHead({
  title: '我的打赏记录',
});
</script>

<style scoped lang="scss">
.donations-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 700;
    color: var(--puyu-heading-text);
    margin: 0;
  }
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.donations-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.donation-item {
  padding: 1.5rem;
}

.donation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.donation-amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: #f59e0b;
}

.donation-status {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 500;
  
  &.status-pending {
    background: #fef3c7;
    color: #92400e;
  }
  
  &.status-paid {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.status-failed {
    background: #fee2e2;
    color: #991b1b;
  }
  
  &.status-refunded {
    background: #e5e7eb;
    color: #374151;
  }
}

.donation-message {
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 0.75rem;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: #374151;
}

.donation-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #6b7280;
}
</style>
