<template>
  <div style="padding: 2rem; font-family: monospace;">
    <h1>认证状态调试</h1>
    
    <div style="margin: 2rem 0; padding: 1rem; background: #f5f5f5; border-radius: 4px;">
      <h2>Store 状态</h2>
      <pre>{{ storeState }}</pre>
    </div>
    
    <div style="margin: 2rem 0; padding: 1rem; background: #f5f5f5; border-radius: 4px;">
      <h2>LocalStorage</h2>
      <pre>{{ localStorageState }}</pre>
    </div>
    
    <div style="margin: 2rem 0;">
      <button @click="refreshState" style="padding: 0.5rem 1rem; margin-right: 1rem;">
        刷新状态
      </button>
      <button @click="testCheckAuth" style="padding: 0.5rem 1rem; margin-right: 1rem;">
        测试 checkAuth
      </button>
      <button @click="clearAuth" style="padding: 0.5rem 1rem;">
        清除认证
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { useAuth } from '~/composables/useAuth';

const authStore = useAuthStore();
const { checkAuth, logout } = useAuth();

const storeState = computed(() => ({
  user: authStore.user,
  token: authStore.token ? authStore.token.substring(0, 50) + '...' : null,
  isAuthenticated: authStore.isAuthenticated,
  isSubscribed: authStore.isSubscribed,
}));

const localStorageState = ref({});

const refreshState = () => {
  if (import.meta.client) {
    localStorageState.value = {
      auth_token: localStorage.getItem('auth_token')?.substring(0, 50) + '...' || null,
      refresh_token: localStorage.getItem('refresh_token')?.substring(0, 50) + '...' || null,
    };
  }
};

const testCheckAuth = async () => {
  console.log('手动调用 checkAuth...');
  const result = await checkAuth();
  console.log('checkAuth 结果:', result);
  refreshState();
};

const clearAuth = () => {
  logout();
  refreshState();
};

onMounted(() => {
  refreshState();
});
</script>
