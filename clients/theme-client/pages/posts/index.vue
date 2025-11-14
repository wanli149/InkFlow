<template>
  <div class="posts-page">
    <div class="page-header">
      <h1>所有文章</h1>
      <p class="page-description">探索我们的内容库</p>
    </div>
    
    <div class="posts-content">
      <!-- 使用 postListModules 配置渲染聚合页 -->
      <div v-for="module in postListModules" :key="module.order" class="post-module">
        <component :is="getModuleComponent(module.type)" :settings="module.settings" />
      </div>
      
      <!-- 默认内容 -->
      <div v-if="postListModules.length === 0">
        <ModulePostList :settings="defaultSettings" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { useThemeStore } from '~/stores/theme';

definePageMeta({
  title: '所有文章',
});

const themeStore = useThemeStore();
const postListModules = computed(() => themeStore.config.postListModules || []);

const defaultSettings = {
  title: '所有文章',
  limit: 20,
  showPagination: true,
};

// 导入模块组件
const ModulePostList = defineAsyncComponent(() => import('~/components/modules/ModulePostList.vue'));
const ModuleSectionModule = defineAsyncComponent(() => import('~/components/modules/ModuleSectionModule.vue'));
const ModuleAdModule = defineAsyncComponent(() => import('~/components/modules/ModuleAdModule.vue'));

const getModuleComponent = (type: string) => {
  const componentMap: Record<string, any> = {
    'PostList': ModulePostList,
    'SectionModule': ModuleSectionModule,
    'AdModule': ModuleAdModule,
  };
  
  return componentMap[type] || ModulePostList;
};
</script>

<style scoped lang="scss">
.posts-page {
  padding: 2rem 0;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
  
  h1 {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    color: var(--puyu-heading-text);
  }
  
  .page-description {
    font-size: 1.125rem;
    color: #666;
    margin: 0;
  }
}

.posts-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.post-module {
  // 模块样式由各个模块组件定义
}
</style>
