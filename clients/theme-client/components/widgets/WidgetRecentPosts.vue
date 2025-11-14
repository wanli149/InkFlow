<template>
  <div class="widget widget-recent-posts">
    <h3 class="widget-title">{{ settings.title || '最新文章' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <ul v-else class="posts-list">
      <li v-for="post in posts" :key="post.id" class="post-item">
        <NuxtLink :to="`/${post.slug}`" class="post-link">
          <img
            v-if="settings.showThumbnail && post.featuredImage"
            :src="post.featuredImage"
            :alt="post.title"
            class="post-thumbnail"
          />
          <div class="post-content">
            <span class="post-title">{{ post.title }}</span>
            <p v-if="settings.showExcerpt && post.excerpt" class="post-excerpt">
              {{ post.excerpt }}
            </p>
            <div class="post-meta">
              <span class="post-date">{{ formatDate(post.publishedAt) }}</span>
              <span v-if="settings.showStats" class="post-stats">
                <span v-if="post.viewCount" class="stat-item">
                  👁 {{ post.viewCount }}
                </span>
                <span v-if="post.likeCount" class="stat-item">
                  ❤️ {{ post.likeCount }}
                </span>
              </span>
            </div>
          </div>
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
    showThumbnail?: boolean;
    showExcerpt?: boolean;
    showAuthor?: boolean;
    showStats?: boolean;
    categoryId?: string;
  };
}

const props = defineProps<Props>();

const GET_RECENT_POSTS = gql`
  query GetRecentPosts($limit: Int, $offset: Int, $status: PostStatus) {
    posts(limit: $limit, offset: $offset, status: $status) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      viewCount
      likeCount
    }
  }
`;

const { result, loading, error } = useQuery(GET_RECENT_POSTS, {
  limit: props.settings.limit || 5,
  offset: 0,
  status: 'PUBLISHED',
});

const posts = computed(() => {
  const allPosts = result.value?.posts || [];
  // 按发布时间排序（最新的在前）
  return [...allPosts]
    .sort((a: any, b: any) => {
      const dateA = new Date(a.publishedAt).getTime();
      const dateB = new Date(b.publishedAt).getTime();
      return dateB - dateA;
    })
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
.widget-recent-posts {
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
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    color: var(--puyu-accent-color);
    
    .post-title {
      text-decoration: underline;
    }
    
    .post-thumbnail {
      transform: scale(1.05);
    }
  }
}

.post-thumbnail {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
  transition: transform var(--puyu-transition-speed) ease;
}

.post-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.post-title {
  font-size: 0.9375rem;
  line-height: 1.5;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-excerpt {
  font-size: 0.8125rem;
  line-height: 1.4;
  color: #666;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #999;
  flex-wrap: wrap;
}

.post-date {
  flex-shrink: 0;
}

.post-author {
  flex-shrink: 0;
}

.post-stats {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
  
  .stat-item {
    display: flex;
    align-items: center;
    gap: 0.125rem;
  }
}
</style>
