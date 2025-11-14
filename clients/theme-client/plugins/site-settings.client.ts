// 站点设置插件 - 在应用启动时加载站点设置
export default defineNuxtPlugin({
  name: 'site-settings',
  dependsOn: ['apollo-client'], // 确保在 apollo-client 插件之后执行
  setup() {
    // 不在插件中直接加载，而是提供一个初始化方法
    // 实际加载会在 app.vue 的 onMounted 中进行
    console.log('[Site Settings] Plugin registered');
  }
});
