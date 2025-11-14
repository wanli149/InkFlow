<template>
  <div class="theme-sidebar">
    <!-- 按照架构设计，必须遍历 sidebarWidgets 数组 -->
    <div v-for="widget in widgets" :key="`${widget.type}-${widget.order}`" class="sidebar-widget">
      <component :is="getWidgetComponent(widget.type)" :settings="widget.settings" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, defineAsyncComponent } from 'vue';
import { useThemeStore } from '~/stores/theme';
import type { SidebarWidget } from '~/types/theme';

const themeStore = useThemeStore();

// 使用 ref 避免SSR不匹配，正确指定类型
const widgets = ref<SidebarWidget[]>([]);

// 生成唯一ID来追踪实例
const instanceId = Math.random().toString(36).substr(2, 9);

// 在客户端挂载后更新数据
onMounted(() => {
  widgets.value = themeStore.sidebarWidgets;
  console.log(`[ThemeSidebar ${instanceId}] MOUNTED - widgets count:`, widgets.value.length);
  console.log(`[ThemeSidebar ${instanceId}] Widget types:`, widgets.value.map(w => w.type));
  
  // 监听store变化
  watch(() => themeStore.sidebarWidgets, (newWidgets) => {
    console.log(`[ThemeSidebar ${instanceId}] Widgets updated:`, newWidgets.map(w => w.type));
    widgets.value = newWidgets;
  });
});

onUnmounted(() => {
  console.log(`[ThemeSidebar ${instanceId}] UNMOUNTED`);
});

// 直接导入 Widget 组件
const WidgetTopPosts = defineAsyncComponent(() => import('~/components/widgets/WidgetTopPosts.vue'));
const WidgetRecentPosts = defineAsyncComponent(() => import('~/components/widgets/WidgetRecentPosts.vue'));
const WidgetMembershipBlock = defineAsyncComponent(() => import('~/components/widgets/WidgetMembershipBlock.vue'));
const WidgetEmailSubscription = defineAsyncComponent(() => import('~/components/widgets/WidgetEmailSubscription.vue'));
const WidgetSocialShare = defineAsyncComponent(() => import('~/components/widgets/WidgetSocialShare.vue'));
const WidgetAdSlot = defineAsyncComponent(() => import('~/components/widgets/WidgetAdSlot.vue'));
const WidgetCategoriesList = defineAsyncComponent(() => import('~/components/widgets/WidgetCategoriesList.vue'));
const WidgetTagCloud = defineAsyncComponent(() => import('~/components/widgets/WidgetTagCloud.vue'));
const WidgetRelatedPosts = defineAsyncComponent(() => import('~/components/widgets/WidgetRelatedPosts.vue'));
const WidgetFriendLinks = defineAsyncComponent(() => import('~/components/widgets/WidgetFriendLinks.vue'));
const WidgetSeriesList = defineAsyncComponent(() => import('~/components/widgets/WidgetSeriesList.vue'));
const WidgetQuote = defineAsyncComponent(() => import('~/components/widgets/WidgetQuote.vue'));
const WidgetCommentList = defineAsyncComponent(() => import('~/components/widgets/WidgetCommentList.vue'));

const getWidgetComponent = (type: string) => {
  // Widget 组件映射
  const componentMap: Record<string, any> = {
    'TopPosts': WidgetTopPosts,
    'RecentPosts': WidgetRecentPosts,
    'MembershipBlock': WidgetMembershipBlock,
    'EmailSubscription': WidgetEmailSubscription,
    'SocialShare': WidgetSocialShare,
    'AdSlot': WidgetAdSlot,
    'CategoriesList': WidgetCategoriesList,
    'TagCloud': WidgetTagCloud,
    'RelatedPosts': WidgetRelatedPosts,
    'FriendLinks': WidgetFriendLinks,
    'SeriesList': WidgetSeriesList,
    'Quote': WidgetQuote,
    'CommentList': WidgetCommentList,
  };
  
  const component = componentMap[type];
  if (!component) {
    console.warn(`[ThemeSidebar] Unknown widget type: ${type}, using TopPosts as fallback`);
  }
  return component || WidgetTopPosts;
};
</script>

<style scoped lang="scss">
.theme-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.sidebar-widget {
  // Widget 样式将在各个 widget 组件中定义
}
</style>
