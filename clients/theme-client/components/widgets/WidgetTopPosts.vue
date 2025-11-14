<template>
  <div class="widget widget-top-posts">
    <h3 class="widget-title">{{ settings.title || '热门文章' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <ul v-else class="posts-list">
      <li v-for="(post, index) in posts" :key="post.id" class="post-item">
        <NuxtLink :to="`/${post.slug}`" class="post-link">
          <span class="post-number">{{ index + 1 }}</span>
          <span class="post-title">{{ post.title }}</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    limit?: number;
  };
}

const props = defineProps<Props>();

// 生成唯一ID来追踪实例
const instanceId = Math.random().toString(36).substr(2, 9);

onMounted(() => {
  console.log(`[WidgetTopPosts ${instanceId}] MOUNTED with settings:`, props.settings);
});

onUnmounted(() => {
  console.log(`[WidgetTopPosts ${instanceId}] UNMOUNTED`);
});

const GET_TOP_POSTS = gql`
  query GetTopPosts($limit: Int, $offset: Int, $status: PostStatus) {
    posts(limit: $limit, offset: $offset, status: $status) {
      id
      title
      slug
      viewCount
      publishedAt
    }
  }
`;

const { result, loading, error } = useQuery(GET_TOP_POSTS, {
  limit: props.settings.limit || 5,
  offset: 0,
  status: 'PUBLISHED',
});

const posts = computed(() => {
  // 按浏览量排序（前端排序，因为后端暂不支持排序）
  const allPosts = result.value?.posts || [];
  // 创建副本避免修改只读数组
  return [...allPosts]
    .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
    .slice(0, props.settings.limit || 5);
});
</script>

<style scoped lang="scss">
.widget-top-posts {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.posts-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.post-item {
  margin-bottom: 0.75rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.post-link {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
  transition: color var(--puyu-transition-speed) ease;
  
  &:hover {
    color: var(--puyu-accent-color);
    
    .post-title {
      text-decoration: underline;
    }
  }
}

.post-number {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--puyu-accent-color);
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 4px;
}

.post-title {
  flex: 1;
  font-size: 0.9375rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
