export default defineNuxtRouteMiddleware(() => {
  // 只在客户端运行
  if (process.server) return;

  const token = localStorage.getItem('admin_token');
  const userStr = localStorage.getItem('admin_user');

  // 如果已经登录，重定向到首页
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        return navigateTo('/');
      }
    } catch (error) {
      // 如果解析失败，清除无效数据
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
    }
  }
});