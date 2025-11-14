<template>
  <div class="verify-email-page">
    <div class="verify-container">
      <!-- 验证中 -->
      <div v-if="verifying" class="verifying-state">
        <div class="spinner"></div>
        <h1>验证中...</h1>
        <p>正在验证您的邮箱地址，请稍候</p>
      </div>

      <!-- 验证成功 -->
      <div v-else-if="verified" class="success-state">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1>验证成功！</h1>
        <p>您的邮箱已成功验证，现在可以使用所有功能了。</p>
        <NuxtLink to="/dashboard" class="action-button">
          前往仪表板
        </NuxtLink>
      </div>

      <!-- 验证失败 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h1>验证失败</h1>
        <p class="error-message">{{ error }}</p>
        <div class="error-actions">
          <button @click="resendEmail" class="action-button secondary">
            重新发送验证邮件
          </button>
          <NuxtLink to="/" class="action-button">
            返回首页
          </NuxtLink>
        </div>
      </div>

      <!-- 无效链接 -->
      <div v-else class="invalid-state">
        <div class="warning-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h1>无效的验证链接</h1>
        <p>验证链接无效或已过期</p>
        <NuxtLink to="/" class="action-button">
          返回首页
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const router = useRouter();

const verifying = ref(true);
const verified = ref(false);
const error = ref('');

// 从 URL 获取 token
const token = computed(() => route.query.token as string);

// GraphQL Mutation
const VERIFY_EMAIL_MUTATION = gql`
  mutation VerifyEmail($token: String!) {
    verifyEmail(token: $token)
  }
`;

const RESEND_VERIFICATION_MUTATION = gql`
  mutation ResendVerification {
    resendVerificationEmail
  }
`;

const { mutate: verifyEmail } = useMutation(VERIFY_EMAIL_MUTATION);
const { mutate: resendVerification } = useMutation(RESEND_VERIFICATION_MUTATION);

// 验证邮箱
const performVerification = async () => {
  if (!token.value) {
    verifying.value = false;
    return;
  }

  try {
    await verifyEmail({ token: token.value });
    verified.value = true;
    
    // 3秒后自动跳转
    setTimeout(() => {
      router.push('/dashboard');
    }, 3000);
  } catch (err: any) {
    error.value = err.message || '验证失败，请重试';
  } finally {
    verifying.value = false;
  }
};

// 重新发送验证邮件
const resendEmail = async () => {
  try {
    await resendVerification();
    alert('验证邮件已重新发送，请检查您的邮箱');
  } catch (err: any) {
    alert(err.message || '发送失败，请稍后重试');
  }
};

onMounted(() => {
  performVerification();
});

definePageMeta({
  title: '邮箱验证',
  layout: 'default',
});
</script>

<style scoped lang="scss">
.verify-email-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: linear-gradient(135deg, #f8f7f2 0%, #ffffff 100%);
}

.verify-container {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 12px;
  padding: 3rem 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.verifying-state,
.success-state,
.error-state,
.invalid-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.spinner {
  width: 64px;
  height: 64px;
  border: 4px solid #e5e7eb;
  border-top-color: var(--accent-color, #3A5F5B);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.success-icon,
.error-icon,
.warning-icon {
  width: 64px;
  height: 64px;

  svg {
    width: 100%;
    height: 100%;
  }
}

.success-icon {
  color: #16a34a;
}

.error-icon {
  color: #dc2626;
}

.warning-icon {
  color: #f59e0b;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

p {
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
}

.error-message {
  color: #dc2626;
}

.error-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.action-button {
  display: inline-block;
  padding: 0.875rem 2rem;
  background: var(--accent-color, #3A5F5B);
  color: white;
  text-decoration: none;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--accent-color-dark, #2d4a47);
    transform: translateY(-2px);
  }

  &.secondary {
    background: white;
    color: var(--accent-color, #3A5F5B);
    border: 2px solid var(--accent-color, #3A5F5B);

    &:hover {
      background: var(--accent-color, #3A5F5B);
      color: white;
    }
  }
}

@media (max-width: 640px) {
  .verify-container {
    padding: 2rem 1.5rem;
  }

  h1 {
    font-size: 1.75rem;
  }
}
</style>
