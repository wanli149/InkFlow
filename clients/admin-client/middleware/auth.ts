export default defineNuxtRouteMiddleware((to) => {
  // 只在客户端运行
  if (process.server) return;

  // 优先从 localStorage 读取，否则从 sessionStorage 读取
  let token = localStorage.getItem('admin_token');
  let userStr = localStorage.getItem('admin_user');
  
  if (!token || !userStr) {
    token = sessionStorage.getItem('admin_token');
    userStr = sessionStorage.getItem('admin_user');
  }

  // 如果没有认证信息，重定向到登录页
  if (!token || !userStr) {
    if (to.path !== '/login') {
      return navigateTo('/login');
    }
    return;
  }

  try {
    const user = JSON.parse(userStr);
    
    // 检查用户是否有管理员权限
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return navigateTo('/unauthorized');
    }
  } catch (error) {
    console.error('Failed to parse user data:', error);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    sessionStorage.removeItem('admin_token');
    sessionStorage.removeItem('admin_user');
    return navigateTo('/login');
  }
});