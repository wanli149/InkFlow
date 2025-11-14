<template>
  <div class="post-detail-page">
    <!-- 阅读进度条 -->
    <ReadingProgress />
    
    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
      <p class="debug-info">Slug: {{ postIdOrSlug }}</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error.message }}</p>
      <p class="debug-info">Slug: {{ postIdOrSlug }}</p>
    </div>
    
    <div v-else-if="!post" class="error-state">
      <p>文章不存在</p>
      <p class="debug-info">Slug: {{ postIdOrSlug }}</p>
    </div>
    
    <article v-else class="post-article puyu-article">
      <!-- 目录 -->
      <TableOfContents v-if="post.content" :content="post.content" />
      
      <!-- 系列导航 -->
      <SeriesNavigation 
        v-if="postSeries && post.id"
        :series="postSeries"
        :current-post-id="post.id"
      />
      
      <!-- 文章头部 -->
      <header class="article-header">
        <h1 class="article-title">{{ post.title }}</h1>
        
        <div class="article-meta">
          <span class="meta-date">{{ formatDate(post.createdAt) }}</span>
          <span v-if="post.category" class="meta-separator">·</span>
          <span v-if="post.category" class="meta-category">{{ post.category.name }}</span>
        </div>
        
        <div v-if="post.tags && post.tags.length > 0" class="article-tags">
          <span v-for="tag in post.tags" :key="tag.id" class="tag">
            {{ tag.name }}
          </span>
        </div>
      </header>
      
      <!-- 文章内容 -->
      <div class="article-body">
        <PostContent :content="post.content" :access-level="post.accessLevel" />
      </div>
      
      <!-- 文章底部 -->
      <footer class="article-footer">
        <div class="article-actions">
          <LikeButton 
            v-if="post.id"
            :post-id="post.id" 
            :initial-count="post.likeCount || 0"
            :initial-is-liked="post.isLiked"
          />
          <DonationButton 
            v-if="post.id"
            :post-id="post.id"
            :enabled="true"
          />
          <button class="action-button" @click="shareArticle">
            <span>分享</span>
          </button>
        </div>
      </footer>
    </article>
    
    <!-- 相关文章推荐 -->
    <RelatedPosts 
      v-if="post?.id"
      :post-id="post.id" 
      :limit="5"
      title="相关文章推荐"
    />
    
    <!-- 评论区 -->
    <CommentSection 
      v-if="post?.id"
      :post-id="post.id"
    />
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const postIdOrSlug = computed(() => {
  const params = route.params as { id?: string | string[] };
  const id = params.id;
  return Array.isArray(id) ? id[0] : id || '';
});

// 判断是 ID 还是 slug（UUID 格式为 ID）
const isUUID = computed(() => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(postIdOrSlug.value);
});

const GET_POST_BY_ID = gql`
  query GetPostById($id: ID!) {
    post(id: $id) {
      id
      title
      content
      excerpt
      accessLevel
      authorId
      likeCount
      isLiked
      category {
        id
        name
        slug
      }
      tags {
        id
        name
        slug
      }
      createdAt
      updatedAt
    }
    seriesByPostId(postId: $id) {
      id
      title
      description
      postCount
      posts {
        id
        postId
        order
        post {
          id
          title
          slug
        }
      }
    }
  }
`;

const GET_POST_BY_SLUG = gql`
  query GetPostBySlug($slug: String!) {
    postBySlug(slug: $slug) {
      id
      title
      content
      excerpt
      accessLevel
      authorId
      likeCount
      isLiked
      category {
        id
        name
        slug
      }
      tags {
        id
        name
        slug
      }
      createdAt
      updatedAt
    }
  }
`;

// 当通过 slug 获取文章后，再查询系列信息
const GET_SERIES_BY_POST_ID = gql`
  query GetSeriesByPostId($postId: ID!) {
    seriesByPostId(postId: $postId) {
      id
      title
      description
      postCount
      posts {
        id
        postId
        order
        post {
          id
          title
          slug
        }
      }
    }
  }
`;

// 根据是 ID 还是 slug 使用不同的查询
const { result, loading, error } = useQuery(
  () => isUUID.value ? GET_POST_BY_ID : GET_POST_BY_SLUG,
  () => isUUID.value ? { id: postIdOrSlug.value } : { slug: postIdOrSlug.value },
  {
    clientId: 'default',
    fetchPolicy: 'network-only',
  }
);

const post = computed(() => {
  if (isUUID.value) {
    return result.value?.post;
  }
  return result.value?.postBySlug;
});

const series = computed(() => {
  if (isUUID.value) {
    return result.value?.seriesByPostId;
  }
  // 对于 slug 查询，需要单独查询系列
  return null;
});

// 如果是通过 slug 查询且有文章 ID，查询系列信息
const { result: seriesResult } = useQuery(
  GET_SERIES_BY_POST_ID,
  () => ({ postId: post.value?.id }),
  () => ({
    enabled: !isUUID.value && !!post.value?.id,
  })
);

const postSeries = computed(() => {
  return series.value || seriesResult.value?.seriesByPostId;
});

// 调试信息
if (process.client) {
  watch([result, loading, error, postIdOrSlug], () => {
    console.log('Post Debug:', {
      slug: postIdOrSlug.value,
      loading: loading.value,
      error: error.value,
      result: result.value,
      post: post.value,
    });
  }, { immediate: true });
}

// 设置页面标题 - 使用 computed 确保响应式更新
useHead({
  title: computed(() => post.value?.title || '文章详情'),
  meta: [
    { 
      name: 'description', 
      content: computed(() => post.value?.excerpt || '') 
    },
  ],
});

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const shareArticle = () => {
  if (process.client && navigator.share && post.value) {
    navigator.share({
      title: post.value.title,
      text: post.value.excerpt || '',
      url: window.location.href,
    }).catch(err => console.log('分享失败:', err));
  } else if (process.client) {
    // 复制链接到剪贴板
    navigator.clipboard.writeText(window.location.href);
    alert('链接已复制到剪贴板');
  }
};
</script>

<style scoped lang="scss">
.post-detail-page {
  padding: 2rem 0;
  position: relative;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error-state {
  color: #dc2626;
}

.debug-info {
  font-size: 0.875rem;
  color: #999;
  margin-top: 0.5rem;
}

.post-article {
  max-width: var(--puyu-content-max-width);
  margin: 0 auto;
}

.article-header {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--puyu-border-color);
}

.article-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 1.5rem 0;
  color: var(--puyu-heading-text);
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  color: #666;
  margin-bottom: 1rem;
  
  .meta-author {
    font-weight: 500;
  }
  
  .meta-separator {
    color: #ddd;
  }
  
  .meta-category {
    color: var(--puyu-accent-color);
    font-weight: 500;
  }
}

.article-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  
  .tag {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background-color: #f5f5f5;
    color: #666;
    font-size: 0.875rem;
    border-radius: 999px;
  }
}

.article-body {
  margin-bottom: 3rem;
  line-height: var(--puyu-base-line-height);
  font-size: var(--puyu-base-font-size);
}

.article-resources {
  margin-bottom: 3rem;
  padding: 2rem;
  background-color: #f9f9f9;
  border-radius: var(--puyu-border-radius);
  
  h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 1.5rem 0;
    color: var(--puyu-heading-text);
  }
}

.resource-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.resource-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  text-decoration: none;
  color: inherit;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    transform: translateY(-2px);
  }
}

.resource-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.resource-info {
  flex: 1;
  
  h4 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.25rem 0;
    color: var(--puyu-accent-color);
  }
  
  p {
    font-size: 0.875rem;
    color: #666;
    margin: 0 0 0.5rem 0;
  }
  
  .resource-type {
    display: inline-block;
    padding: 0.125rem 0.5rem;
    background-color: #e5e5e5;
    color: #666;
    font-size: 0.75rem;
    border-radius: 4px;
  }
}

.article-footer {
  padding-top: 2rem;
  border-top: 1px solid var(--puyu-border-color);
}

.article-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.action-button {
  padding: 0.75rem 1.5rem;
  background-color: transparent;
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  color: var(--puyu-heading-text);
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    background-color: var(--puyu-accent-color);
    border-color: var(--puyu-accent-color);
    color: white;
  }
}
</style>
