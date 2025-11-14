<template>
  <div class="forgot-password-page">
    <div class="forgot-password-container">
      <div class="header">
        <h1 class="title">重置密码</h1>
        <p class="subtitle">输入您的邮箱地址，我们将发送重置密码的链接</p>
      </div>

      <div v-if="!emailSent" class="form-wrapper">
        <form @submit.prevent="handleSubmit" class="forgot-password-form">
          <div class="form-group">
            <label for="email">邮箱地址</label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="your@email.com"
              required
              :disabled="submitting"
            />
          </div>

          <button
            type="submit"
            class="submit-button"
            :disabled="submitting || !email"
          >
            {{ submitting ? '发送中...' : '发送重置链接' }}
          </button>

          <p v-if="error" class="error-message">{{ error }}</p>
        </form>

        <div class="footer-links">
          <NuxtLink to="/login" class="back-link">
            返回登录
          </NuxtLink>
        </div>
      </div>

      <div v-else class="success-state">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2>邮件已发送</h2>
        <p>
          我们已向 <strong>{{ email }}</strong> 发送了重置密码的链接。
          <br />
          请检查您的邮箱并点击链接重置密码。
        </p>
        <p class="hint">
          如果您没有收到邮件，请检查垃圾邮件文件夹，或
          <button @click="resetForm" class="resend-link">重新发送</button>
        </p>
        <NuxtLink to="/login" class="back-button">
          返回登录
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const email = ref('');
const submitting = ref(false);
const error = ref('');
const emailSent = ref(false);

// GraphQL Mutation
const FORGOT_PASSWORD_MUTATION = gql`
  mutation ForgotPassword($email: String!) {
    forgotPassword(email: $email)
  }
`;

const { mutate: forgotPassword } = useMutation(FORGOT_PASSWORD_MUTATION);

// 处理提交
const handleSubmit = async () => {
  if (!email.value) return;

  submitting.value = true;
  error.value = '';

  try {
    await forgotPassword({
      email: email.value,
    });

    emailSent.value = true;
  } catch (err: any) {
    error.value = err.message || '发送失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
};

// 重置表单
const resetForm = () => {
  emailSent.value = false;
  error.value = '';
};

definePageMeta({
  title: '重置密码',
  layout: 'default',
});
</script>

<style scoped lang="scss">
.forgot-password-page {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
}

.forgot-password-container {
  width: 100%;
  max-width: 480px;
  background: white;
  border-radius: 12px;
  padding: 3rem 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #1f2937;
}

.subtitle {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.6;
}

.form-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.forgot-password-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
  }

  input {
    padding: 0.875rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.2s;

    &:focus {
      border-color: var(--accent-color, #3A5F5B);
    }

    &:disabled {
      background: #f9fafb;
      cursor: not-allowed;
    }

    &::placeholder {
      color: #9ca3af;
    }
  }
}

.submit-button {
  padding: 0.875rem;
  background: var(--accent-color, #3A5F5B);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: var(--accent-color-dark, #2d4a47);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.error-message {
  color: #dc2626;
  font-size: 0.875rem;
  text-align: center;
  margin: 0;
}

.footer-links {
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.back-link {
  color: var(--accent-color, #3A5F5B);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
}

.success-state {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.success-icon {
  width: 64px;
  height: 64px;
  color: #16a34a;

  svg {
    width: 100%;
    height: 100%;
  }
}

.success-state h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.success-state p {
  color: #6b7280;
  line-height: 1.6;
  margin: 0;

  strong {
    color: #374151;
  }
}

.hint {
  font-size: 0.875rem;
  color: #9ca3af;
}

.resend-link {
  background: none;
  border: none;
  color: var(--accent-color, #3A5F5B);
  text-decoration: underline;
  cursor: pointer;
  font-size: inherit;
  padding: 0;

  &:hover {
    color: var(--accent-color-dark, #2d4a47);
  }
}

.back-button {
  display: inline-block;
  padding: 0.75rem 2rem;
  background: var(--accent-color, #3A5F5B);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
  margin-top: 1rem;

  &:hover {
    background: var(--accent-color-dark, #2d4a47);
  }
}

@media (max-width: 640px) {
  .forgot-password-container {
    padding: 2rem 1.5rem;
  }

  .title {
    font-size: 1.75rem;
  }
}
</style>
