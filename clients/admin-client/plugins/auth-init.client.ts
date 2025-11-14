export default defineNuxtPlugin(() => {
  // 只在客户端运行，恢复认证状态
  const { restoreAuth } = useAuth();
  
  // 恢复认证状态
  restoreAuth();
  
  console.log('Auth initialization plugin loaded');
});