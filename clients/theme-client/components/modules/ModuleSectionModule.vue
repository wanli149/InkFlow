<template>
  <div class="module-section" :class="`layout-${settings.layout || 'default'}`">
    <div v-if="settings.title" class="section-header">
      <h2 class="section-title">{{ settings.title }}</h2>
      <p v-if="settings.description" class="section-description">
        {{ settings.description }}
      </p>
    </div>
    
    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error.message }}</p>
    </div>
    
    <div v-else class="section-content">
      <div
        v-for="post in posts"
        :key="post.id"
        class="section-item"
      >
        <NuxtLink :to="`/posts/${post.id}`" class="item-link">
          <div v-if="settings.showImage && post.featuredImage" class="item-image">
            <img :src="post.featuredImage" :alt="post.title" loading="lazy" />
          </div>
          
          <div class="item-content">
            <h3 class="item-title">{{ post.title }}</h3>
            
            <p v-if="settings.showExcerpt && post.excerpt" class="item-excerpt">
              {{ post.excerpt }}
            </p>
            
            <div class="item-meta">
              <span class="meta-date">{{ formatDate(post.publishedAt) }}</span>
              <span v-if="post.category" class="meta-category">
                {{ post.category.name }}
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
    
    <div v-if="settings.showMoreLink" class="section-footer">
      <NuxtLink :to="settings.moreLink || '/posts'" class="more-link">
        查看更多 →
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
    description?: string;
    layout?: 'default' | 'grid' | 'list';
    limit?: number;
    showImage?: boolean;
    showExcerpt?: boolean;
    showMoreLink?: boolean;
    moreLink?: string;
    categoryId?: string;
  };
}

const props = defineProps<Props>();

const GET_SECTION_POSTS = gql`
  query GetSectionPosts($limit: Int, $categoryId: ID, $status: PostStatus) {
    posts(limit: $limit, categoryId: $categoryId, status: $status) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      category {
        id
        name
      }
    }
  }
`;

const { result, loading, error } = useQuery(GET_SECTION_POSTS, {
  limit: props.settings.limit || 5,
  categoryId: props.settings.categoryId || null,
  status: 'PUBLISHED',
});

const posts = computed(() => {
  return result.value?.posts || [];
});

const formatDate = (date: string | Date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
  });
};
</script>

<style scoped lang="scss">
.module-section {
  margin-bottom: 3rem;
  padding: 2rem;
  background-color: var(--puyu-secondary-background);
  border-radius: var(--puyu-border-radius);
  box-shadow: var(--puyu-shadow-intensity);
}

.section-header {
  margin-bottom: 2rem;
  text-align: center;
  
  .section-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--puyu-heading-text);
    margin: 0 0 0.5rem 0;
  }
  
  .section-description {
    font-size: 1rem;
    color: #666;
    margin: 0;
  }
}

.loading-state,
.error-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #666;
}

.error-state {
  color: #dc2626;
}

.section-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

// 默认布局
.layout-default {
  .section-item {
    border-bottom: 1px solid var(--puyu-border-color);
    padding-bottom: 1.5rem;
    
    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
  }
}

// 网格布局
.layout-grid {
  .section-content {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1.5rem;
  }
  
  .section-item {
    border: 1px solid var(--puyu-border-color);
    border-radius: var(--puyu-border-radius);
    overflow: hidden;
    transition: all var(--puyu-transition-speed) ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: var(--puyu-shadow-intensity);
    }
  }
}

// 列表布局
.layout-list {
  .section-item {
    display: flex;
    gap: 1rem;
    padding: 1rem;
    border-radius: var(--puyu-border-radius);
    transition: background-color var(--puyu-transition-speed) ease;
    
    &:hover {
      background-color: #f9f9f9;
    }
  }
  
  .item-image {
    width: 120px;
    height: 80px;
    flex-shrink: 0;
  }
}

.item-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.item-image {
  width: 100%;
  height: 180px;
  overflow: hidden;
  background-color: #f5f5f5;
  border-radius: var(--puyu-border-radius);
  margin-bottom: 1rem;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--puyu-transition-speed) ease;
  }
  
  .item-link:hover & img {
    transform: scale(1.05);
  }
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--puyu-heading-text);
  line-height: 1.4;
  
  .item-link:hover & {
    color: var(--puyu-accent-color);
  }
}

.item-excerpt {
  font-size: 0.9375rem;
  color: #666;
  line-height: 1.6;
  margin: 0 0 0.75rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #999;
  
  .meta-category {
    color: var(--puyu-accent-color);
  }
}

.section-footer {
  margin-top: 2rem;
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid var(--puyu-border-color);
  
  .more-link {
    color: var(--puyu-accent-color);
    text-decoration: none;
    font-weight: 500;
    transition: opacity var(--puyu-transition-speed) ease;
    
    &:hover {
      opacity: 0.8;
    }
  }
}
</style>
