<template>
  <ErrorBoundary
    title="文章列表加载失败"
    message="无法加载文章列表，请稍后重试"
    :show-retry="true"
    @retry="handleRetry"
  >
    <div class="module-post-list">
      <div class="module-header-wrapper">
        <div v-if="settings.title" class="module-header">
          <h2 class="module-title">{{ settings.title }}</h2>
        </div>
        
        <!-- 筛选和排序控制 -->
        <div v-if="settings.showFilters" class="filter-controls">
          <div v-if="settings.showSortOptions" class="sort-control">
            <label for="sort-select" class="sr-only">排序方式</label>
            <select
              id="sort-select"
              v-model="currentSort"
              class="sort-select"
              @change="handleSortChange"
            >
              <option value="latest">最新发布</option>
              <option value="oldest">最早发布</option>
              <option value="title">标题排序</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-state">
        <p>加载失败: {{ error.message }}</p>
      </div>
      
      <!-- 文章列表 -->
      <div v-else-if="!loading || posts.length > 0" class="post-list" :class="`layout-${settings.layout || 'default'}`">
      <!-- 渐进式加载文章 -->
      <article
        v-for="(post, index) in visiblePosts"
        :key="post.id"
        class="post-item puyu-card"
        :class="getPostClass(index)"
      >
        <NuxtLink :to="`/posts/${post.slug}`" class="post-link">
          <!-- 文章图片（用于新布局） - 渐进式加载 -->
          <div v-if="settings.showImage !== false && post.featuredImage" class="post-image">
            <img
              :src="getProgressiveImageSrc(post.featuredImage)"
              :alt="post.title"
              loading="lazy"
              @error="handleImageError"
            />
          </div>
          
          <div class="post-header">
            <h3 class="post-title">{{ post.title }}</h3>
            <div v-if="post.accessLevel !== 'PUBLIC'" class="post-badge">
              <span v-if="post.accessLevel === 'PAID'" class="badge paid">付费</span>
              <span v-else-if="post.accessLevel === 'TIER_1'" class="badge tier1">青铜会员</span>
              <span v-else-if="post.accessLevel === 'TIER_2'" class="badge tier2">白银会员</span>
              <span v-else-if="post.accessLevel === 'TIER_3'" class="badge tier3">黄金会员</span>
            </div>
          </div>
          
          <div v-if="post.excerpt" class="post-excerpt">
            {{ post.excerpt }}
          </div>
          
          <div class="post-meta">
            <span v-if="settings.showAuthor" class="post-author">作者ID: {{ post.authorId }}</span>
            <span v-if="settings.showDate" class="post-date">{{ formatDate(post.publishedAt) }}</span>
            <span v-if="settings.showReadingTime" class="post-reading-time">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ calculateReadingTime(post.content || post.excerpt) }}
            </span>
            <span class="post-status">{{ getStatusLabel(post.status) }}</span>
          </div>
        </NuxtLink>
      </article>
      
      <!-- 分页控制 -->
      <div v-if="settings.showPagination && hasMore" class="pagination">
        <!-- 加载更多按钮 -->
        <button
          v-if="!settings.paginationType || settings.paginationType === 'load-more'"
          @click="loadMore"
          class="puyu-button"
          :disabled="loadingMore"
        >
          {{ loadingMore ? '加载中...' : '加载更多' }}
        </button>
        
        <!-- 无限滚动触发器 -->
        <div
          v-if="settings.paginationType === 'infinite-scroll'"
          ref="infiniteScrollTrigger"
          class="infinite-scroll-trigger"
        >
          <span v-if="loadingMore">加载中...</span>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div v-if="posts.length === 0 && !loading" class="empty-state">
        <p>暂无文章</p>
      </div>
      
      <!-- 骨架屏（仅在客户端且首次加载时显示） -->
      <ClientOnly>
        <div v-if="loading && posts.length === 0" class="skeleton-list" :class="`layout-${settings.layout || 'default'}`">
          <SkeletonLoader
            v-for="i in (settings.limit || 3)"
            :key="`skeleton-${i}`"
            :variant="settings.layout === 'default' ? 'post-list' : 'post-card'"
          />
        </div>
      </ClientOnly>
    </div>
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { ref, watch, onUnmounted, computed } from 'vue';
import ErrorBoundary from '~/components/ErrorBoundary.vue';
import SkeletonLoader from '~/components/SkeletonLoader.vue';

interface Props {
  settings: {
    title?: string;
    limit?: number;
    showPagination?: boolean;
    showAuthor?: boolean;
    showDate?: boolean;
    categoryId?: string;
    tagId?: string;
    layout?: 'default' | 'magazine' | 'card-grid' | 'masonry';
    columns?: number;
    showImage?: boolean;
    showFilters?: boolean;
    showSortOptions?: boolean;
    showReadingTime?: boolean;
    paginationType?: 'load-more' | 'infinite-scroll' | 'pagination';
    enableAnimation?: boolean;
    animationType?: 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'zoom-in' | 'zoom-out' | 'slide-in';
  };
}

const props = defineProps<Props>();

// GraphQL查询 - 匹配后端实际Schema
const GET_POSTS = gql`
  query GetPosts($limit: Int, $offset: Int, $status: PostStatus) {
    posts(limit: $limit, offset: $offset, status: $status) {
      id
      title
      slug
      excerpt
      featuredImage
      accessLevel
      status
      publishedAt
      authorId
      viewCount
    }
  }
`;

const currentOffset = ref(0);
const loadingMore = ref(false);
const allPosts = ref<any[]>([]);
const currentSort = ref('latest');
const infiniteScrollTrigger = ref<HTMLElement | null>(null);
let infiniteScrollObserver: IntersectionObserver | null = null;

const { result, error, loading, refetch } = useQuery(GET_POSTS, {
  limit: props.settings.limit || 10,
  offset: currentOffset.value,
  status: 'PUBLISHED', // 只查询已发布的文章
});

// 监听查询结果
watch(result, (newResult) => {
  if (newResult?.posts) {
    if (currentOffset.value === 0) {
      // 首次加载
      allPosts.value = newResult.posts;
    } else {
      // 加载更多
      allPosts.value = [...allPosts.value, ...newResult.posts];
    }
  }
}, { immediate: true });

const posts = computed(() => {
  let sorted = [...allPosts.value];
  
  // 根据排序选项排序
  switch (currentSort.value) {
    case 'latest':
      sorted.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      break;
    case 'oldest':
      sorted.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
      break;
    case 'title':
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
      break;
  }
  
  return sorted;
});

// 直接显示所有文章
const visiblePosts = computed(() => posts.value);

const hasMore = computed(() => {
  // 如果返回的文章数量等于请求的limit，说明可能还有更多
  const lastResult = result.value?.posts || [];
  return lastResult.length === (props.settings.limit || 10);
});

const loadMore = async () => {
  if (!hasMore.value || loadingMore.value) return;
  
  loadingMore.value = true;
  currentOffset.value += props.settings.limit || 10;
  
  try {
    await refetch({
      limit: props.settings.limit || 10,
      offset: currentOffset.value,
      status: 'PUBLISHED',
    });
  } catch (err) {
    console.error('Failed to load more posts:', err);
    // 回滚offset
    currentOffset.value -= props.settings.limit || 10;
  } finally {
    loadingMore.value = false;
  }
};

const formatDate = (date: string) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    'DRAFT': '草稿',
    'PUBLISHED': '已发布',
    'ARCHIVED': '已归档',
  };
  return statusMap[status] || status;
};

// 计算阅读时长（基于摘要长度估算）
const calculateReadingTime = (excerpt: string): string => {
  if (!excerpt) return '3 分钟';
  
  // 移除HTML标签
  const text = excerpt.replace(/<[^>]*>/g, '');
  
  // 计算字数（中文按字符，英文按单词）
  const chineseChars = text.match(/[\u4e00-\u9fa5]/g)?.length || 0;
  const englishWords = text.match(/[a-zA-Z]+/g)?.length || 0;
  
  // 摘要通常是文章的 10-15%，所以乘以 8 来估算全文
  const estimatedChars = chineseChars * 8;
  const estimatedWords = englishWords * 8;
  
  // 假设中文阅读速度 400字/分钟，英文 200词/分钟
  const minutes = Math.ceil((estimatedChars / 400) + (estimatedWords / 200));
  
  return minutes < 1 ? '1 分钟' : `${minutes} 分钟`;
};

// 根据布局和索引返回文章的 class
const getPostClass = (index: number) => {
  const layout = props.settings.layout || 'default';
  
  if (layout === 'magazine' && index === 0) {
    return 'featured-post';
  }
  
  return '';
};

// 处理排序变化
const handleSortChange = () => {
  // 排序在 computed 中自动处理
};

// 设置无限滚动
const setupInfiniteScroll = () => {
  if (props.settings.paginationType !== 'infinite-scroll' || !infiniteScrollTrigger.value) {
    return;
  }
  
  infiniteScrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && hasMore.value && !loadingMore.value) {
          loadMore();
        }
      });
    },
    {
      rootMargin: '100px',
    }
  );
  
  infiniteScrollObserver.observe(infiniteScrollTrigger.value);
};

// 清理无限滚动
const cleanupInfiniteScroll = () => {
  if (infiniteScrollObserver) {
    infiniteScrollObserver.disconnect();
    infiniteScrollObserver = null;
  }
};

// 监听触发器元素
watch(infiniteScrollTrigger, (newTrigger) => {
  cleanupInfiniteScroll();
  if (newTrigger) {
    setupInfiniteScroll();
  }
});

// 组件卸载时清理
onUnmounted(() => {
  cleanupInfiniteScroll();
});

// 重试处理
const handleRetry = async () => {
  currentOffset.value = 0;
  allPosts.value = [];
  await refetch({
    limit: props.settings.limit || 10,
    offset: 0,
    status: 'PUBLISHED',
  });
};

// 渐进式图片加载
const getProgressiveImageSrc = (src: string) => {
  // 可以在这里实现低质量占位图逻辑
  // 例如：返回缩略图URL或模糊版本
  return src;
};

// 图片加载错误处理
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  // 使用默认占位图
  img.src = '/images/placeholder.jpg';
};
</script>

<style scoped lang="scss">
.module-post-list {
  .module-header-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    gap: 1rem;
    flex-wrap: wrap;
  }
  
  .module-header {
    .module-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--puyu-heading-text);
      margin: 0;
    }
  }
  
  .filter-controls {
    display: flex;
    gap: 1rem;
    align-items: center;
  }
  
  .sort-control {
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border-width: 0;
    }
    
    .sort-select {
      padding: 0.5rem 2rem 0.5rem 1rem;
      border: 1px solid var(--puyu-border-color);
      border-radius: var(--puyu-border-radius);
      background-color: white;
      font-size: 0.875rem;
      cursor: pointer;
      transition: border-color var(--puyu-transition-speed) ease;
      
      &:hover {
        border-color: var(--puyu-accent-color);
      }
      
      &:focus {
        outline: none;
        border-color: var(--puyu-accent-color);
        box-shadow: 0 0 0 3px rgba(58, 95, 91, 0.1);
      }
    }
  }
  
  .skeleton-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    
    &.layout-card-grid,
    &.layout-magazine {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    &.layout-masonry {
      column-count: 3;
      column-gap: 1.5rem;
      
      @media (max-width: 1024px) {
        column-count: 2;
      }
      
      @media (max-width: 768px) {
        column-count: 1;
      }
    }
  }
  
  .loading-state,
  .error-state,
  .empty-state {
    text-align: center;
    padding: 2rem;
    color: #666;
  }
  
  .error-state {
    color: #dc2626;
  }
  
  .post-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    
    // Magazine 布局
    &.layout-magazine {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      
      .post-item.featured-post {
        grid-column: 1 / -1;
        grid-row: 1;
        
        .post-link {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: center;
        }
        
        .post-title {
          font-size: 2rem;
        }
      }
      
      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        
        .post-item.featured-post .post-link {
          grid-template-columns: 1fr;
        }
      }
    }
    
    // Card Grid 布局
    &.layout-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
      
      .post-item {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      
      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }
    
    // Masonry 布局
    &.layout-masonry {
      column-count: 3;
      column-gap: 1.5rem;
      
      .post-item {
        break-inside: avoid;
        margin-bottom: 1.5rem;
      }
      
      @media (max-width: 1024px) {
        column-count: 2;
      }
      
      @media (max-width: 768px) {
        column-count: 1;
      }
    }
  }
  
  .post-item {
    padding: 1.5rem;
    transition: all var(--puyu-transition-speed) ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: var(--puyu-shadow-intensity);
    }
  }
  
  .post-link {
    text-decoration: none;
    color: inherit;
    display: block;
  }
  
  .post-image {
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-radius: var(--puyu-border-radius);
    margin-bottom: 1rem;
    background-color: #f5f5f5;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform var(--puyu-transition-speed) ease;
    }
    
    .post-link:hover & img {
      transform: scale(1.05);
    }
  }
  
  .post-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 0.75rem;
    
    .post-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--puyu-heading-text);
      margin: 0;
      flex: 1;
    }
    
    .post-badge {
      margin-left: 1rem;
      
      .badge {
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 500;
        
        &.paid {
          background-color: #fef3c7;
          color: #92400e;
        }
        
        &.tier1 {
          background-color: #fde68a;
          color: #92400e;
        }
        
        &.tier2 {
          background-color: #dbeafe;
          color: #1e40af;
        }
        
        &.tier3 {
          background-color: #fef3c7;
          color: #92400e;
        }
      }
    }
  }
  
  .post-excerpt {
    color: #666;
    line-height: 1.6;
    margin-bottom: 0.75rem;
  }
  
  .post-meta {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.875rem;
    color: #999;
    flex-wrap: wrap;
    
    .post-author,
    .post-date,
    .post-status {
      // 元信息样式
    }
    
    .post-reading-time {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      
      svg {
        width: 1rem;
        height: 1rem;
      }
    }
  }
  
  .pagination {
    margin-top: 2rem;
    text-align: center;
  }
  
  .infinite-scroll-trigger {
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 0.875rem;
  }
}
</style>