<template>
  <div class="login-page">
    <div class="puyu-content">
      <div class="login-card puyu-card">
        <h1>登录</h1>
        <p class="login-description">登录以访问付费内容和管理订阅</p>
        
        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="email">邮箱</label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              placeholder="your@email.com"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="password">密码</label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              placeholder="••••••••"
              class="form-input"
            />
          </div>
          
          <div v-if="error" class="error-message">
            {{ error }}
          </div>
          
          <button type="submit" class="puyu-button" :disabled="loading">
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </form>
        
        <div class="login-footer">
          <p>还没有账号？<NuxtLink to="/register">立即注册</NuxtLink></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';

definePageMeta({
  title: '登录',
  layout: 'default',
});

const route = useRoute();
const router = useRouter();
const { login } = useAuth();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const result = await login(email.value, password.value);
    
    if (result.success) {
      // 重定向到原始页面或首页
      const redirect = route.query['redirect'] as string || '/';
      router.push(redirect);
    } else {
      error.value = result.error || '登录失败，请重试';
    }
  } catch (err: any) {
    error.value = err.message || '登录失败，请重试';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
.login-page {
  padding: 4rem 0;
  min-height: 60vh;
  display: flex;
  align-items: center;
}

.login-card {
  max-width: 450px;
  margin: 0 auto;
  padding: 3rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    text-align: center;
    color: var(--puyu-heading-text);
  }
}

.login-description {
  text-align: center;
  color: #666;
  margin: 0 0 2rem 0;
  font-size: 0.9375rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  label {
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--puyu-heading-text);
  }
}

.form-input {
  padding: 0.75rem 1rem;
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  font-size: 1rem;
  font-family: var(--puyu-font-stack);
  transition: border-color var(--puyu-transition-speed) ease;
  
  &:focus {
    outline: none;
    border-color: var(--puyu-accent-color);
  }
}

.error-message {
  padding: 0.75rem 1rem;
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: var(--puyu-border-radius);
  color: #c00;
  font-size: 0.875rem;
}

.login-footer {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid var(--puyu-border-color);
  text-align: center;
  
  p {
    margin: 0;
    font-size: 0.9375rem;
    color: #666;
    
    a {
      color: var(--puyu-accent-color);
      text-decoration: none;
      font-weight: 500;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
