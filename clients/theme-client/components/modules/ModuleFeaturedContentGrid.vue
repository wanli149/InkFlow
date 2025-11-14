<template>
  <div class="module-featured-content-grid">
    <div v-if="settings.title" class="module-header">
      <h2 class="module-title">{{ settings.title }}</h2>
    </div>
    
    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error.message }}</p>
    </div>
    
    <div v-else class="featured-grid">
      <NuxtLink
        v-for="post in posts"
        :key="post.id"
        :to="`/posts/${post.slug}`"
        class="featured-card puyu-card"
      >
        <div v-if="post.featuredImage" class="card-image">
          <img :src="post.featuredImage" :alt="post.title" loading="lazy" />
        </div>
        
        <div class="card-content">
          <h3 class="card-title">{{ post.title }}</h3>
          
          <p v-if="settings.showExcerpt && post.excerpt" class="card-excerpt">
            {{ post.excerpt }}
          </p>
          
          <div class="card-meta">
            <span class="meta-author">{{ post.author?.username }}</span>
            <span class="meta-date">{{ formatDate(post.publishedAt) }}</span>
          </div>
          
          <div v-if="post.accessLevel !== 'PUBLIC'" class="card-badge">
            <span class="badge-premium">{{ getAccessLevelLabel(post.accessLevel) }}</span>
          </div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    limit?: number;
    showExcerpt?: boolean;
    categoryId?: string;
  };
}

const props = defineProps<Props>();

// 移除复杂的动画效果系统

const GET_FEATURED_POSTS = gql`
  query GetFeaturedPosts($limit: Int, $offset: Int, $status: PostStatus, $featured: Boolean) {
    posts(limit: $limit, offset: $offset, status: $status, featured: $featured) {
      id
      title
      slug
      excerpt
      featuredImage
      accessLevel
      authorId
      publishedAt
    }
  }
`;

const { result, loading, error } = useQuery(GET_FEATURED_POSTS, {
  limit: props.settings.limit || 6,
  offset: 0,
  status: 'PUBLISHED',
  featured: true, // 只显示精选文章
});

const posts = computed(() => {
  return result.value?.posts || [];
});

const formatDate = (date: string) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getAccessLevelLabel = (level: string) => {
  const labels: Record<string, string> = {
    PAID: '付费',
    TIER_1: '会员',
    TIER_2: '高级会员',
    TIER_3: 'VIP',
  };
  return labels[level] || '付费';
};
</script>

<style scoped lang="scss">
.module-featured-content-grid {
  margin-bottom: 3rem;
}

.module-header {
  margin-bottom: 2rem;
  
  .module-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--puyu-heading-text);
    margin: 0;
  }
}

.loading-state,
.error-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #666;
}

.error-state {
  color: #dc2626;
}

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.featured-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: all var(--puyu-transition-speed) ease;
  position: relative;
  
  &:hover {
    text-decoration: none;
  }
}

.card-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
  background-color: #f5f5f5;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--puyu-transition-speed) ease;
  }
  
  .featured-card:hover & img {
    transform: scale(1.05);
  }
}

.card-content {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
  color: var(--puyu-heading-text);
  line-height: 1.4;
}

.card-excerpt {
  font-size: 0.9375rem;
  color: #666;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #999;
  
  .meta-author {
    font-weight: 500;
  }
}

.card-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  
  .badge-premium {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background-color: var(--puyu-accent-color);
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    border-radius: 999px;
  }
}
</style>
