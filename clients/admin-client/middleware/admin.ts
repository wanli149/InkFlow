export default defineNuxtRouteMiddleware(() => {
  // 只在客户端执行
  if (process.server) return;

  const { isAdmin, restoreAuth } = useAuth();

  // 确保认证状态已恢复
  restoreAuth();

  // 检查是否有管理员权限
  if (!isAdmin.value) {
    return navigateTo('/unauthorized');
  }
});
