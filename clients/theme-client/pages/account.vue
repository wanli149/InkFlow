<template>
  <div class="account-page">
    <div class="puyu-content">
      <h1 class="page-title">账户管理</h1>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>加载中...</p>
      </div>
      
      <!-- 用户信息 -->
      <div v-else class="account-sections">
        <!-- 基本信息 -->
        <section class="account-section puyu-card">
          <h2>基本信息</h2>
          <div class="info-grid">
            <div class="info-item">
              <label>用户名</label>
              <p>{{ user?.username }}</p>
            </div>
            <div class="info-item">
              <label>邮箱</label>
              <p>{{ user?.email }}</p>
            </div>
            <div class="info-item">
              <label>角色</label>
              <p>{{ getRoleName(user?.role) }}</p>
            </div>
          </div>
        </section>
        
        <!-- 订阅状态 -->
        <section class="account-section puyu-card">
          <h2>订阅状态</h2>
          
          <div v-if="!subscriptionStatus?.isActive" class="no-subscription">
            <p>您当前没有活跃的订阅</p>
            <NuxtLink to="/subscription" class="puyu-button">
              查看会员计划
            </NuxtLink>
          </div>
          
          <div v-else class="subscription-info">
            <div class="tier-badge" :class="`tier-${subscriptionStatus.currentTier?.level}`">
              {{ subscriptionStatus.currentTier?.name }}
            </div>
            <div class="info-grid">
              <div class="info-item">
                <label>到期时间</label>
                <p>{{ formatDate(subscriptionStatus.expiresAt) }}</p>
              </div>
              <div class="info-item">
                <label>状态</label>
                <p class="status-active">有效</p>
              </div>
            </div>
            <div class="subscription-actions">
              <NuxtLink to="/subscription" class="puyu-button secondary">
                升级会员
              </NuxtLink>
              <button @click="handleCancelSubscription" class="puyu-button danger">
                取消订阅
              </button>
            </div>
          </div>
        </section>
        
        <!-- 订单历史 -->
        <section class="account-section puyu-card">
          <h2>订单历史</h2>
          
          <div v-if="!orders || orders.length === 0" class="no-orders">
            <p>暂无订单记录</p>
          </div>
          
          <div v-else class="orders-list">
            <div v-for="order in orders" :key="order.id" class="order-item">
              <div class="order-info">
                <p class="order-id">订单号: {{ order.id.substring(0, 8) }}...</p>
                <p class="order-amount">¥{{ order.amount }}</p>
              </div>
              <div class="order-meta">
                <span class="order-status" :class="`status-${order.status.toLowerCase()}`">
                  {{ getOrderStatusName(order.status) }}
                </span>
                <span class="order-date">{{ formatDate(order.createdAt) }}</span>
              </div>
            </div>
          </div>
        </section>
        
        <!-- 账户操作 -->
        <section class="account-section puyu-card">
          <h2>账户操作</h2>
          <div class="action-buttons">
            <button @click="handleChangePassword" class="puyu-button secondary">
              修改密码
            </button>
            <button @click="handleLogout" class="puyu-button danger">
              退出登录
            </button>
          </div>
        </section>
      </div>

      <!-- 修改密码弹窗 -->
      <div v-if="showChangePasswordModal" class="modal-overlay" @click="showChangePasswordModal = false">
        <div class="modal-content" @click.stop>
          <h3>修改密码</h3>
          <form @submit.prevent="submitChangePassword">
            <div class="form-group">
              <label>当前密码</label>
              <input
                v-model="changePasswordForm.currentPassword"
                type="password"
                required
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>新密码</label>
              <input
                v-model="changePasswordForm.newPassword"
                type="password"
                required
                minlength="6"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>确认新密码</label>
              <input
                v-model="changePasswordForm.confirmPassword"
                type="password"
                required
                minlength="6"
                class="form-input"
              />
            </div>
            <div class="modal-actions">
              <button type="button" @click="showChangePasswordModal = false" class="puyu-button secondary">
                取消
              </button>
              <button type="submit" :disabled="changePasswordLoading" class="puyu-button">
                {{ changePasswordLoading ? '提交中...' : '确认修改' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuth } from '~/composables/useAuth';
import { useRouter } from 'vue-router';

definePageMeta({
  title: '账户管理',
  middleware: 'auth', // 需要登录
});

const router = useRouter();
const { user, logout } = useAuth();

// GraphQL 查询
const GET_SUBSCRIPTION_STATUS = gql`
  query GetSubscriptionStatus {
    subscriptionStatus {
      userId
      currentTier {
        id
        name
        level
      }
      expiresAt
      isActive
    }
  }
`;

const GET_MY_ORDERS = gql`
  query GetMyOrders {
    myOrders(take: 10) {
      id
      amount
      status
      createdAt
    }
  }
`;

// 查询订阅状态
const { result: statusResult, loading: statusLoading } = useQuery(GET_SUBSCRIPTION_STATUS);
const subscriptionStatus = computed(() => statusResult.value?.subscriptionStatus);

// 查询订单历史
const { result: ordersResult, loading: ordersLoading } = useQuery(GET_MY_ORDERS);
const orders = computed(() => ordersResult.value?.myOrders || []);

const loading = computed(() => statusLoading.value || ordersLoading.value);

// 格式化日期
const formatDate = (date: string) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// 获取角色名称
const getRoleName = (role: string | undefined) => {
  if (!role) return '未知';
  const roleNames: Record<string, string> = {
    ADMIN: '管理员',
    EDITOR: '编辑',
    AUTHOR: '作者',
    USER: '普通用户',
    GUEST: '访客',
  };
  return roleNames[role] || role;
};

// 获取订单状态名称
const getOrderStatusName = (status: string) => {
  const statusNames: Record<string, string> = {
    PENDING: '待支付',
    PAID: '已支付',
    CANCELLED: '已取消',
    REFUNDED: '已退款',
  };
  return statusNames[status] || status;
};

// 取消订阅
const CANCEL_SUBSCRIPTION = gql`
  mutation CancelSubscription($subscriptionId: ID!) {
    cancelUserSubscription(subscriptionId: $subscriptionId)
  }
`;

const { mutate: cancelSubscriptionMutation } = useMutation(CANCEL_SUBSCRIPTION);

// 处理取消订阅
const handleCancelSubscription = async () => {
  if (!subscriptionStatus.value?.currentTier?.id) {
    return;
  }

  if (!confirm('确定要取消订阅吗？取消后将在到期时失效。')) {
    return;
  }

  try {
    // 这里需要订阅 ID，实际应该从 subscriptionStatus 中获取
    // 暂时使用 tier ID 作为示例
    await cancelSubscriptionMutation({
      subscriptionId: subscriptionStatus.value.currentTier.id,
    });

    alert('订阅已取消，将在到期时失效');
    // 重新加载订阅状态
    window.location.reload();
  } catch (error: any) {
    alert('取消订阅失败: ' + error.message);
  }
};

// 修改密码状态
const showChangePasswordModal = ref(false);
const changePasswordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});
const changePasswordLoading = ref(false);

// GraphQL Mutation
const CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input)
  }
`;

const { mutate: changePasswordMutation } = useMutation(CHANGE_PASSWORD);

// 处理修改密码
const handleChangePassword = () => {
  showChangePasswordModal.value = true;
  changePasswordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
};

// 提交修改密码
const submitChangePassword = async () => {
  if (changePasswordForm.value.newPassword !== changePasswordForm.value.confirmPassword) {
    alert('两次输入的新密码不一致');
    return;
  }

  if (changePasswordForm.value.newPassword.length < 6) {
    alert('新密码至少需要 6 个字符');
    return;
  }

  changePasswordLoading.value = true;

  try {
    await changePasswordMutation({
      input: {
        currentPassword: changePasswordForm.value.currentPassword,
        newPassword: changePasswordForm.value.newPassword,
      },
    });

    alert('密码修改成功！');
    showChangePasswordModal.value = false;
  } catch (error: any) {
    alert('修改密码失败: ' + error.message);
  } finally {
    changePasswordLoading.value = false;
  }
};

// 处理退出登录
const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    logout();
    router.push('/');
  }
};
</script>

<style scoped lang="scss">
.account-page {
  min-height: 100vh;
  padding: 2rem 0;
}

.page-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  color: var(--puyu-heading-text);
}

.loading-state {
  text-align: center;
  padding: 3rem;

  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid var(--puyu-border-color);
    border-top-color: var(--puyu-accent-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.account-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.account-section {
  padding: 2rem;

  h2 {
    font-size: 1.5rem;
    margin: 0 0 1.5rem 0;
    color: var(--puyu-heading-text);
  }
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.info-item {
  label {
    display: block;
    font-size: 0.875rem;
    color: #666;
    margin-bottom: 0.5rem;
  }

  p {
    margin: 0;
    font-size: 1rem;
    color: var(--puyu-heading-text);
    font-weight: 500;
  }
}

.no-subscription,
.no-orders {
  text-align: center;
  padding: 2rem;
  color: #666;

  p {
    margin: 0 0 1rem 0;
  }
}

.subscription-info {
  .tier-badge {
    display: inline-block;
    padding: 0.5rem 1rem;
    border-radius: 999px;
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 1.5rem;

    &.tier-0 {
      background-color: #f3f4f6;
      color: #6b7280;
    }

    &.tier-1 {
      background-color: #fef3c7;
      color: #92400e;
    }

    &.tier-2 {
      background-color: #dbeafe;
      color: #1e40af;
    }

    &.tier-3 {
      background-color: #fef3c7;
      color: #92400e;
      border: 2px solid #f59e0b;
    }
  }

  .status-active {
    color: #10b981;
    font-weight: 600;
  }
}

.subscription-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);

  .order-info {
    .order-id {
      margin: 0 0 0.25rem 0;
      font-size: 0.875rem;
      color: #666;
    }

    .order-amount {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--puyu-heading-text);
    }
  }

  .order-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;

    .order-status {
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;

      &.status-pending {
        background-color: #fef3c7;
        color: #92400e;
      }

      &.status-paid {
        background-color: #d1fae5;
        color: #065f46;
      }

      &.status-cancelled {
        background-color: #fee2e2;
        color: #991b1b;
      }
    }

    .order-date {
      font-size: 0.75rem;
      color: #666;
    }
  }
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.puyu-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: var(--puyu-border-radius);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;

  &:not(.secondary):not(.danger) {
    background-color: var(--puyu-accent-color);
    color: white;

    &:hover:not(:disabled) {
      opacity: 0.9;
    }
  }

  &.secondary {
    background-color: transparent;
    color: var(--puyu-accent-color);
    border: 1px solid var(--puyu-accent-color);

    &:hover:not(:disabled) {
      background-color: var(--puyu-accent-color);
      color: white;
    }
  }

  &.danger {
    background-color: #ef4444;
    color: white;

    &:hover:not(:disabled) {
      background-color: #dc2626;
    }
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: var(--puyu-border-radius);
  max-width: 500px;
  width: 90%;

  h3 {
    margin: 0 0 1.5rem 0;
    color: var(--puyu-heading-text);
  }
}

.form-group {
  margin-bottom: 1.5rem;

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: var(--puyu-heading-text);
  }

  .form-input {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--puyu-border-color);
    border-radius: var(--puyu-border-radius);
    font-size: 1rem;

    &:focus {
      outline: none;
      border-color: var(--puyu-accent-color);
    }
  }
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .subscription-actions,
  .action-buttons {
    flex-direction: column;
  }

  .order-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    .order-meta {
      align-items: flex-start;
    }
  }

  .modal-content {
    padding: 1.5rem;
  }

  .modal-actions {
    flex-direction: column;
  }
}
</style>
