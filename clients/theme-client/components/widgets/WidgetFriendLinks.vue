<template>
  <div class="widget widget-friend-links">
    <h3 class="widget-title">{{ settings.title || '友情链接' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <div v-else-if="links.length > 0" :class="['links-container', `layout-${settings.layout || 'list'}`]">
      <a
        v-for="link in links"
        :key="link.id"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        class="link-item"
        :title="link.description || link.name"
      >
        <img
          v-if="settings.showLogo && link.logo"
          :src="link.logo"
          :alt="link.name"
          class="link-logo"
        />
        <span class="link-name">{{ link.name }}</span>
      </a>
    </div>
    
    <div v-else class="widget-empty">
      <p>暂无友情链接</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    layout?: 'list' | 'grid';
    showLogo?: boolean;
    limit?: number;
  };
}

const props = defineProps<Props>();

const GET_FRIEND_LINKS = gql`
  query GetFriendLinks($activeOnly: Boolean) {
    friendLinks(activeOnly: $activeOnly) {
      id
      name
      url
      description
      logo
      order
    }
  }
`;

const { result, loading, error } = useQuery(GET_FRIEND_LINKS, {
  activeOnly: true,
});

const links = computed(() => {
  const allLinks = result.value?.friendLinks || [];
  const limit = props.settings.limit || allLinks.length;
  return allLinks.slice(0, limit);
});
</script>

<style scoped lang="scss">
.widget-friend-links {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error,
.widget-empty {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.links-container {
  &.layout-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  &.layout-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
}

.link-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  text-decoration: none;
  color: inherit;
  border-radius: var(--puyu-border-radius);
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    background-color: var(--puyu-primary-background);
    color: var(--puyu-accent-color);
    transform: translateX(4px);
  }
}

.link-logo {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}

.link-name {
  font-size: 0.9375rem;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// Grid 布局特殊样式
.layout-grid .link-item {
  flex-direction: column;
  text-align: center;
  padding: 0.75rem;
  
  &:hover {
    transform: translateY(-2px);
  }
}

.layout-grid .link-logo {
  width: 32px;
  height: 32px;
}

.layout-grid .link-name {
  white-space: normal;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>
