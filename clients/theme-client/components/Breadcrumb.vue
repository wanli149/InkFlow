<template>
  <nav v-if="breadcrumbs.length > 0" class="breadcrumb" aria-label="面包屑导航">
    <ol class="breadcrumb-list">
      <li
        v-for="(item, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
      >
        <NuxtLink
          v-if="item.path && index < breadcrumbs.length - 1"
          :to="item.path"
          class="breadcrumb-link"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else class="breadcrumb-current">
          {{ item.label }}
        </span>
        <span v-if="index < breadcrumbs.length - 1" class="breadcrumb-separator">
          /
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface Props {
  items?: BreadcrumbItem[];
  autoGenerate?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  autoGenerate: true,
});

const route = useRoute();

// 自动生成面包屑
const generateBreadcrumbs = (): BreadcrumbItem[] => {
  const breadcrumbs: BreadcrumbItem[] = [
    { label: '首页', path: '/' },
  ];

  const pathSegments = route.path.split('/').filter(Boolean);

  // 路由映射
  const routeLabels: Record<string, string> = {
    posts: '文章',
    post: '文章',
    tag: '标签',
    category: '分类',
    author: '作者',
    search: '搜索',
    about: '关于',
    contact: '联系',
    dashboard: '仪表板',
    profile: '个人资料',
    subscribe: '订阅',
    payment: '支付',
    login: '登录',
    register: '注册',
    'forgot-password': '忘记密码',
  };

  let currentPath = '';
  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    
    // 跳过动态参数（如 ID）
    if (segment.match(/^[0-9a-f-]{36}$/i) || segment.match(/^\d+$/)) {
      return;
    }

    const label = routeLabels[segment] || segment;
    
    // 最后一个不添加链接
    if (index === pathSegments.length - 1) {
      breadcrumbs.push({ label });
    } else {
      breadcrumbs.push({ label, path: currentPath });
    }
  });

  return breadcrumbs;
};

// 计算最终的面包屑
const breadcrumbs = computed(() => {
  if (props.items.length > 0) {
    return props.items;
  }
  
  if (props.autoGenerate) {
    return generateBreadcrumbs();
  }
  
  return [];
});
</script>

<style scoped lang="scss">
.breadcrumb {
  padding: 1rem 0;
  font-size: 0.875rem;
}

.breadcrumb-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.breadcrumb-link {
  color: #6b7280;
  text-decoration: none;
  transition: color 0.2s;

  &:hover {
    color: var(--accent-color, #3A5F5B);
    text-decoration: underline;
  }
}

.breadcrumb-current {
  color: #1f2937;
  font-weight: 500;
}

.breadcrumb-separator {
  color: #d1d5db;
  user-select: none;
}

@media (max-width: 640px) {
  .breadcrumb {
    font-size: 0.8125rem;
  }

  .breadcrumb-list {
    gap: 0.375rem;
  }

  .breadcrumb-item {
    gap: 0.375rem;
  }
}
</style>
