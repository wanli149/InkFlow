<template>
  <div class="widget widget-related-posts">
    <h3 class="widget-title">{{ settings.title || '相关文章' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <ul v-else-if="posts.length > 0" class="posts-list">
      <li v-for="post in posts" :key="post.id" class="post-item">
        <NuxtLink :to="`/${post.slug}`" class="post-link">
          <span class="post-title">{{ post.title }}</span>
          <span v-if="post.publishedAt" class="post-date">{{ formatDate(post.publishedAt) }}</span>
        </NuxtLink>
      </li>
    </ul>
    
    <div v-else class="widget-empty">
      <p>暂无相关文章</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useRoute } from 'vue-router';

interface Props {
  settings: {
    title?: string;
    limit?: number;
    postId?: string; // 如果不提供，从路由获取
  };
}

const props = defineProps<Props>();
const route = useRoute();

// 获取当前文章 ID
const currentPostId = computed(() => {
  if (props.settings.postId) {
    return props.settings.postId;
  }
  
  // 从路由参数获取（可能是 id 或 slug）
  const params = route.params as { id?: string | string[]; slug?: string | string[] };
  const id = params.id || params.slug;
  return Array.isArray(id) ? id[0] : id || '';
});

// 注意：后端暂时没有 relatedPosts 查询，这里使用 posts 查询并在前端过滤
// TODO: 未来可以在后端实现基于标签/分类的相关文章推荐
const GET_RELATED_POSTS = gql`
  query GetRelatedPosts($limit: Int) {
    posts(limit: $limit, status: PUBLISHED) {
      id
      title
      slug
      publishedAt
    }
  }
`;

const { result, loading, error } = useQuery(
  GET_RELATED_POSTS,
  {
    limit: (props.settings.limit || 5) + 1, // 多获取一个用于排除当前文章
  }
);

const posts = computed(() => {
  const allPosts = result.value?.posts || [];
  // 排除当前文章
  return allPosts
    .filter((post: any) => post.id !== currentPostId.value && post.slug !== currentPostId.value)
    .slice(0, props.settings.limit || 5);
});

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  if (days < 365) return `${Math.floor(days / 30)}个月前`;
  return `${Math.floor(days / 365)}年前`;
};
</script>

<style scoped lang="scss">
.widget-related-posts {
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
  flex-direction: column;
  gap: 0.25rem;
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

.post-title {
  font-size: 0.9375rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-date {
  font-size: 0.75rem;
  color: #999;
}
</style>
