<template>
  <div class="widget widget-quick-nav">
    <h3 class="widget-title">{{ settings.title || '快速导航' }}</h3>

    <nav class="quick-nav">
      <NuxtLink
        v-for="link in navLinks"
        :key="link.url"
        :to="link.url"
        class="nav-item"
        :class="{ active: isActive(link.url) }"
      >
        <span v-if="link.icon" class="nav-icon">{{ link.icon }}</span>
        <span class="nav-text">{{ link.text }}</span>
        <span v-if="link.badge" class="nav-badge">{{ link.badge }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
interface NavLink {
  text: string;
  url: string;
  icon?: string;
  badge?: string | number;
}

interface Props {
  settings: {
    title?: string;
    links?: NavLink[];
    showIcons?: boolean;
  };
}

const props = defineProps<Props>();
const route = useRoute();

const defaultLinks: NavLink[] = [
  { text: '首页', url: '/', icon: '🏠' },
  { text: '文章', url: '/posts', icon: '📝' },
  { text: '分类', url: '/categories', icon: '📁' },
  { text: '标签', url: '/tags', icon: '🏷️' },
  { text: '归档', url: '/archive', icon: '📅' },
  { text: '关于', url: '/about', icon: 'ℹ️' },
];

const navLinks = computed(() => {
  const links = props.settings.links || defaultLinks;
  if (!props.settings.showIcons) {
    return links.map(link => ({ ...link, icon: undefined }));
  }
  return links;
});

const isActive = (url: string) => {
  if (url === '/') {
    return route.path === '/';
  }
  return route.path.startsWith(url);
};
</script>

<style scoped lang="scss">
.widget-quick-nav {
  // Widget 基础样式继承
}

.quick-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.875rem;
  text-decoration: none;
  color: var(--puyu-body-text);
  border-radius: 6px;
  font-size: 0.9375rem;
  transition: all var(--puyu-transition-speed) ease;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 0;
    background: var(--puyu-accent-color);
    border-radius: 0 2px 2px 0;
    transition: height var(--puyu-transition-speed) ease;
  }

  &:hover {
    background: #f5f5f5;
    color: var(--puyu-accent-color);
    padding-left: 1.125rem;

    &::before {
      height: 60%;
    }

    .nav-icon {
      transform: scale(1.2);
    }
  }

  &.active {
    background: rgba(58, 95, 91, 0.08);
    color: var(--puyu-accent-color);
    font-weight: 500;
    padding-left: 1.125rem;

    &::before {
      height: 80%;
    }
  }
}

.nav-icon {
  font-size: 1.125rem;
  flex-shrink: 0;
  transition: transform var(--puyu-transition-speed) ease;
}

.nav-text {
  flex: 1;
}

.nav-badge {
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  background: var(--puyu-accent-color);
  color: white;
  border-radius: 999px;
  font-weight: 500;
  flex-shrink: 0;
}
</style>
