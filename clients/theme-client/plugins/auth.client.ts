/**
 * 认证初始化插件
 * 在客户端启动时恢复用户认证状态
 */
export default defineNuxtPlugin({
  name: 'auth-init',
  dependsOn: ['apollo-client'], // 确保在 Apollo 客户端之后执行
  async setup() {
    console.log('[auth-init plugin] 开始执行');
    const { checkAuth } = useAuth();
    
    // 在客户端启动时检查认证状态
    if (import.meta.client) {
      console.log('[auth-init plugin] 客户端环境，调用 checkAuth');
      const result = await checkAuth();
      console.log('[auth-init plugin] checkAuth 结果:', result);
    } else {
      console.log('[auth-init plugin] 服务端环境，跳过');
    }
  },
});
