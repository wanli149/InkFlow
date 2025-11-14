<template>
  <Teleport to="body">
    <div v-if="isOpen" class="register-modal-overlay" @click="closeModal">
      <div class="register-modal" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">注册墨流账号</h2>
          <button class="close-btn" @click="closeModal">
            <XMarkIcon class="w-5 h-5" />
          </button>
        </div>

        <div class="modal-body">
          <!-- 错误提示 -->
          <div v-if="error" class="error-message">
            <ExclamationTriangleIcon class="w-5 h-5" />
            <span>{{ error }}</span>
          </div>

          <form @submit.prevent="handleRegister" class="register-form">
            <div class="form-group">
              <label for="username" class="form-label">用户名</label>
              <input
                id="username"
                v-model="form.username"
                type="text"
                class="form-input"
                placeholder="请输入用户名"
                required
                :disabled="loading"
              />
            </div>

            <div class="form-group">
              <label for="email" class="form-label">邮箱</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="form-input"
                placeholder="请输入邮箱地址"
                required
                :disabled="loading"
              />
            </div>

            <div class="form-group">
              <label for="password" class="form-label">密码</label>
              <input
                id="password"
                v-model="form.password"
                type="password"
                class="form-input"
                placeholder="请输入密码（至少6位）"
                required
                minlength="6"
                :disabled="loading"
              />
            </div>

            <div class="form-group">
              <label for="confirmPassword" class="form-label">确认密码</label>
              <input
                id="confirmPassword"
                v-model="form.confirmPassword"
                type="password"
                class="form-input"
                placeholder="请再次输入密码"
                required
                :disabled="loading"
              />
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="register-btn"
                :disabled="loading || !isFormValid"
              >
                <span v-if="loading" class="loading-spinner"></span>
                {{ loading ? '注册中...' : '注册' }}
              </button>
            </div>
          </form>

          <div class="modal-footer">
            <p class="footer-text">
              已有账号？
              <button @click="switchToLogin" class="link-btn">立即登录</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { XMarkIcon, ExclamationTriangleIcon } from '@heroicons/vue/24/outline';

interface Props {
  isOpen: boolean;
}

interface Emits {
  close: [];
  switchToLogin: [];
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { register } = useAuth();

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const loading = ref(false);
const error = ref('');

const isFormValid = computed(() => {
  return form.value.username.length >= 2 &&
         form.value.email.includes('@') &&
         form.value.password.length >= 6 &&
         form.value.password === form.value.confirmPassword;
});

const closeModal = () => {
  emit('close');
  // 重置表单
  form.value = { username: '', email: '', password: '', confirmPassword: '' };
  error.value = '';
};

const switchToLogin = () => {
  emit('switchToLogin');
};

const handleRegister = async () => {
  if (!isFormValid.value) {
    error.value = '请检查表单信息';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const result = await register(
      form.value.email,
      form.value.username,
      form.value.password
    );
    
    if (result.success) {
      closeModal();
      // 可以添加成功提示
      console.log('注册成功');
    } else {
      error.value = result.error || '注册失败';
    }
  } catch (err: any) {
    error.value = err.message || '注册失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};

// 监听 Escape 键关闭弹窗
onMounted(() => {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.isOpen) {
      closeModal();
    }
  };
  
  document.addEventListener('keydown', handleEscape);
  
  onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape);
  });
});
</script>

<style scoped lang="scss">
.register-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.register-modal {
  background: var(--puyu-secondary-background);
  border-radius: calc(var(--puyu-border-radius) * 2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 420px;
  margin: 1rem;
  animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.5rem 0;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--puyu-heading-text);
  margin: 0;
  font-family: var(--puyu-font-stack);
}

.close-btn {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    background: rgba(0, 0, 0, 0.05);
    color: #666;
  }
}

.modal-body {
  padding: 1.5rem;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #fef2f2;
  color: #dc2626;
  padding: 0.75rem 1rem;
  border-radius: var(--puyu-border-radius);
  font-size: 0.875rem;
  margin-bottom: 1rem;
  border: 1px solid #fecaca;
}

.register-form {
  .form-group {
    margin-bottom: 1rem;
  }
  
  .form-label {
    display: block;
    font-weight: 500;
    color: var(--puyu-heading-text);
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
  
  .form-input {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid var(--puyu-border-color);
    border-radius: var(--puyu-border-radius);
    font-size: 0.9375rem;
    font-family: var(--puyu-font-stack);
    transition: all var(--puyu-transition-speed) ease;
    background: var(--puyu-secondary-background);
    
    &:focus {
      outline: none;
      border-color: var(--puyu-accent-color);
      box-shadow: 0 0 0 3px rgba(58, 95, 91, 0.1);
    }
    
    &:disabled {
      background: #f9f9f9;
      color: #999;
      cursor: not-allowed;
    }
    
    &::placeholder {
      color: #999;
    }
  }
}

.form-actions {
  margin-top: 1.5rem;
}

.register-btn {
  width: 100%;
  background: var(--puyu-accent-color);
  color: white;
  border: none;
  border-radius: var(--puyu-border-radius);
  padding: 0.875rem 1rem;
  font-size: 0.9375rem;
  font-weight: 500;
  font-family: var(--puyu-font-stack);
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  
  &:hover:not(:disabled) {
    background: #2d4a47;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.modal-footer {
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid var(--puyu-border-color);
  margin-top: 1.5rem;
}

.footer-text {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

.link-btn {
  background: none;
  border: none;
  color: var(--puyu-accent-color);
  cursor: pointer;
  font-weight: 500;
  text-decoration: underline;
  transition: color var(--puyu-transition-speed) ease;
  
  &:hover {
    color: #2d4a47;
  }
}

// 动画
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 响应式设计
@media (max-width: 480px) {
  .register-modal {
    margin: 0.5rem;
    max-width: none;
  }
  
  .modal-header,
  .modal-body {
    padding: 1rem;
  }
  
  .modal-title {
    font-size: 1.25rem;
  }
}
</style>