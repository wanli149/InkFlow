<template>
  <div>
    <LoadingProgress />
    <NuxtLayout>
      <NuxtPage :transition="{
        name: 'page',
        mode: 'out-in',
        onBeforeEnter: onPageBeforeEnter,
        onAfterLeave: onPageAfterLeave
      }" />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import { useSiteSettingsSSR } from '~/composables/useSiteSettingsSSR';
import { useThemeStore } from '~/stores/theme';
import LoadingProgress from '~/components/LoadingProgress.vue';

// 使用 SSR 友好的方式一次性获取所有配置
const { appConfig } = await useSiteSettingsSSR();

// 初始化 theme store（如果有主题配置）
const themeStore = useThemeStore();
if (appConfig.value?.themeSettings) {
  themeStore.setSettings(appConfig.value.themeSettings);
}

// 计算属性用于动态标题
const siteName = computed(() => appConfig.value?.siteSettings?.siteName || 'InkFlow');
const siteDescription = computed(() => appConfig.value?.siteSettings?.siteDescription || '现代化的博客系统');

// 计算 Favicon 和 OG 图片
const siteFavicon = computed(() => appConfig.value?.siteSettings?.siteFavicon || '/favicon.ico');
const siteOgImage = computed(() => appConfig.value?.siteSettings?.siteOgImage || '');
const siteUrl = computed(() => appConfig.value?.siteSettings?.siteUrl || 'http://localhost:3000');

// 统计代码
const analytics = computed(() => appConfig.value?.siteSettings?.analytics || {});

// 注入统计代码
if (process.client) {
  watch(analytics, (newAnalytics) => {
    if (newAnalytics) {
      // Google Analytics - 只在有效 ID 时加载
      if (newAnalytics.googleAnalyticsId && !newAnalytics.googleAnalyticsId.includes('XXXXXXXXXX')) {
        const gaScript = document.createElement('script');
        gaScript.async = true;
        gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${newAnalytics.googleAnalyticsId}`;
        document.head.appendChild(gaScript);
        
        const gaConfig = document.createElement('script');
        gaConfig.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${newAnalytics.googleAnalyticsId}');
        `;
        document.head.appendChild(gaConfig);
      }
      
      // 百度统计
      if (newAnalytics.baiduAnalyticsId) {
        const baiduScript = document.createElement('script');
        baiduScript.innerHTML = `
          var _hmt = _hmt || [];
          (function() {
            var hm = document.createElement("script");
            hm.src = "https://hm.baidu.com/hm.js?${newAnalytics.baiduAnalyticsId}";
            var s = document.getElementsByTagName("script")[0]; 
            s.parentNode.insertBefore(hm, s);
          })();
        `;
        document.head.appendChild(baiduScript);
      }
      
      // 自定义统计代码
      if (newAnalytics.customCode) {
        const customScript = document.createElement('div');
        customScript.innerHTML = newAnalytics.customCode;
        document.body.appendChild(customScript);
      }
    }
  }, { immediate: true });
}

// Theme Client root component - 使用动态标题和图标
useHead({
  title: siteName,
  meta: [
    { name: 'description', content: siteDescription },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    // Open Graph 标签
    { property: 'og:title', content: siteName },
    { property: 'og:description', content: siteDescription },
    { property: 'og:image', content: siteOgImage },
    { property: 'og:url', content: siteUrl },
    { property: 'og:type', content: 'website' },
    // Twitter Card 标签
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: siteName },
    { name: 'twitter:description', content: siteDescription },
    { name: 'twitter:image', content: siteOgImage },
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: siteFavicon },
    { rel: 'apple-touch-icon', href: siteFavicon },
    // PWA Manifest
    { rel: 'manifest', href: '/manifest.json' },
    // 预连接到外部资源
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    // 预加载关键字体
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap' },
  ],
});

// 页面过渡回调
const onPageBeforeEnter = () => {
  // 页面进入前滚动到顶部
  if (process.client) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }
};

const onPageAfterLeave = () => {
  // 页面离开后的清理工作
};

// 在客户端挂载时检查认证状态
if (import.meta.client) {
  const { checkAuth } = useAuth();
  const { collectWebVitals } = usePerformanceMonitoring();
  const { initPWA } = usePWA();
  
  onMounted(() => {
    console.log('[app.vue] onMounted - 检查认证状态');
    checkAuth();
    
    // 初始化性能监控
    collectWebVitals();
    
    // 初始化 PWA
    initPWA();
  });
}
</script>

<style>
/* 页面过渡动画 */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), 
              transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>