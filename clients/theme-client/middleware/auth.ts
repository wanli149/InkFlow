import { useAuthStore } from '~/stores/auth';

export default defineNuxtRouteMiddleware(async (to, from) => {
  // 只在客户端执行
  if (import.meta.server) {
    return;
  }

  const authStore = useAuthStore();
  
  // 等待认证状态初始化完成
  if (!authStore.initialized) {
    // 最多等待 2 秒
    let attempts = 0;
    while (!authStore.initialized && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
  }
  
  // 检查是否已登录
  if (!authStore.isAuthenticated) {
    // 保存原始目标路径
    const redirect = to.fullPath;
    return navigateTo(`/login?redirect=${encodeURIComponent(redirect)}`);
  }
});
