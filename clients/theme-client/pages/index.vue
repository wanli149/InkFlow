<template>
  <div class="home-page">
    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error }}</p>
    </div>
    
    <div v-else class="home-content">
      <!-- 首页模块 - 如果配置了模块则显示 -->
      <ClientOnly v-if="homePageModules.length > 0">
        <div v-for="module in homePageModules" :key="module.order" class="home-module">
          <component :is="getModuleComponent(module.type)" :settings="module.settings" />
        </div>
        <template #fallback>
          <div class="animate-pulse space-y-6">
            <div class="bg-gray-200 rounded h-64"></div>
            <div class="bg-gray-200 rounded h-48"></div>
          </div>
        </template>
      </ClientOnly>
      
      <!-- 如果没有配置模块，显示最新文章列表 -->
      <div v-else>
        <ModulePostList :settings="{ title: '最新文章', limit: 10, showPagination: true }" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, defineAsyncComponent } from 'vue';
import { useThemeStore } from '~/stores/theme';
import { useTheme } from '~/composables/useTheme';
import { usePerformance } from '~/composables/usePerformance';
import { useSEO } from '~/composables/useSEO';
import type { HomePageModule } from '~/types/theme';

definePageMeta({
  title: 'InkFlow 璞玉主题',
});

// 设置页面标题
const { data: appConfig } = useNuxtData('appConfig');
const siteName = computed(() => appConfig.value?.siteSettings?.siteName || 'InkFlow');

useHead({
  title: computed(() => siteName.value),
  meta: [
    { name: 'description', content: '欢迎来到 InkFlow 博客' },
  ],
});

const themeStore = useThemeStore();

// 直接使用 store 的计算属性，这样 SSR 和客户端都能正确获取数据
const homePageModules = computed(() => themeStore.homePageModules);
const loading = computed(() => themeStore.loading);
const error = computed(() => themeStore.error);

// 性能监控
const { metrics } = usePerformance();

// SEO 优化
useSEO({
  title: '首页',
  description: '欢迎来到 InkFlow 博客，探索精彩内容',
  type: 'website',
});

// 直接导入模块组件
const ModuleFeaturedContentGrid = defineAsyncComponent(() => import('~/components/modules/ModuleFeaturedContentGrid.vue'));
const ModuleSectionModule = defineAsyncComponent(() => import('~/components/modules/ModuleSectionModule.vue'));
const ModulePostList = defineAsyncComponent(() => import('~/components/modules/ModulePostList.vue'));
const ModuleAdModule = defineAsyncComponent(() => import('~/components/modules/ModuleAdModule.vue'));
const ModuleCustomHTMLModule = defineAsyncComponent(() => import('~/components/modules/ModuleCustomHTMLModule.vue'));
const ModuleHeroBanner = defineAsyncComponent(() => import('~/components/modules/ModuleHeroBanner.vue'));
const ModuleCTA = defineAsyncComponent(() => import('~/components/modules/ModuleCTA.vue'));
const ModuleCarousel = defineAsyncComponent(() => import('~/components/modules/ModuleCarousel.vue'));

const getModuleComponent = (type: string) => {
  // 模块组件映射
  const componentMap: Record<string, any> = {
    'FeaturedContentGrid': ModuleFeaturedContentGrid,
    'SectionModule': ModuleSectionModule,
    'PostList': ModulePostList,
    'AdModule': ModuleAdModule,
    'CustomHTMLModule': ModuleCustomHTMLModule,
    'HeroBanner': ModuleHeroBanner,
    'CTA': ModuleCTA,
    'Carousel': ModuleCarousel,
  };
  
  return componentMap[type] || ModulePostList;
};

// 测试弹窗功能
const testLogin = () => {
  // 触发全局事件来打开登录弹窗
  window.dispatchEvent(new CustomEvent('open-login-modal'));
};

const testRegister = () => {
  // 触发全局事件来打开注册弹窗
  window.dispatchEvent(new CustomEvent('open-register-modal'));
};
</script>

<style scoped lang="scss">
.home-page {
  min-height: 400px;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error-state {
  color: #dc2626;
}

.home-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.home-module {
  // 模块样式将在各个模块组件中定义
}

.default-content {
  .text-muted {
    font-size: 0.875rem;
    color: #999;
  }
}


</style>
