<template>
  <ErrorBoundary
    title="轮播图加载失败"
    message="无法加载轮播内容，请稍后重试"
    :show-retry="true"
    @retry="handleRetry"
  >
    <div class="module-carousel">
      <div v-if="settings.title" class="module-header">
        <h2 class="module-title">{{ settings.title }}</h2>
      </div>
      
      <!-- 骨架屏加载状态 -->
      <div v-if="loading" class="skeleton-carousel">
        <SkeletonLoader variant="carousel" />
      </div>
      
      <div v-else-if="error" class="error-state">
        <p>加载失败: {{ error.message }}</p>
      </div>
    
    <div v-else-if="posts.length > 0" ref="carouselRef" class="carousel-container" :style="{ height: carouselHeight }">
      <!-- 轮播项 -->
      <TransitionGroup :name="transitionName" tag="div" class="carousel-wrapper">
        <div
          v-for="(post, index) in posts"
          v-show="index === currentIndex"
          :key="post.id"
          class="carousel-item"
        >
          <NuxtLink :to="`/posts/${post.slug}`" class="carousel-link">
            <!-- 背景图片 -->
            <div v-if="post.featuredImage" class="carousel-image">
              <img :src="post.featuredImage" :alt="post.title" loading="lazy" />
            </div>
            
            <!-- 内容遮罩 -->
            <div class="carousel-overlay"></div>
            
            <!-- 内容区 -->
            <div class="carousel-content">
              <h3 class="carousel-title">{{ post.title }}</h3>
              <p v-if="post.excerpt" class="carousel-excerpt">{{ post.excerpt }}</p>
              
              <div class="carousel-meta">
                <span class="meta-date">{{ formatDate(post.publishedAt) }}</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </TransitionGroup>
      
      <!-- 导航箭头 -->
      <button
        v-if="settings.showArrows && posts.length > 1"
        class="carousel-arrow prev"
        @click="prevSlide"
        aria-label="上一张"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      
      <button
        v-if="settings.showArrows && posts.length > 1"
        class="carousel-arrow next"
        @click="nextSlide"
        aria-label="下一张"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
      
      <!-- 指示点 -->
      <div v-if="settings.showDots && posts.length > 1" class="carousel-dots">
        <button
          v-for="(post, index) in posts"
          :key="index"
          class="dot"
          :class="{ active: index === currentIndex }"
          @click="goToSlide(index)"
          :aria-label="`跳转到第 ${index + 1} 张`"
        ></button>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <p>暂无内容</p>
    </div>
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import ErrorBoundary from '~/components/ErrorBoundary.vue';
import SkeletonLoader from '~/components/SkeletonLoader.vue';

interface Props {
  settings: {
    title?: string;
    sourceType?: 'featured' | 'category' | 'tag' | 'manual';
    sourceId?: string;
    postIds?: string[];
    limit?: number;
    autoplay?: boolean;
    interval?: number;
    showDots?: boolean;
    showArrows?: boolean;
    transitionEffect?: 'slide' | 'fade';
    height?: number;
  };
}

const props = defineProps<Props>();

const currentIndex = ref(0);
let autoplayTimer: NodeJS.Timeout | null = null;

// 触摸滑动支持
const touchStartX = ref(0);
const touchEndX = ref(0);
const carouselRef = ref<HTMLElement>();

// GraphQL 查询 - 使用项目现有的查询格式
const GET_CAROUSEL_POSTS = gql`
  query GetCarouselPosts($limit: Int, $offset: Int, $status: PostStatus, $featured: Boolean) {
    posts(limit: $limit, offset: $offset, status: $status, featured: $featured) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      authorId
    }
  }
`;

const { result, loading, error } = useQuery(GET_CAROUSEL_POSTS, {
  limit: props.settings.limit || 5,
  offset: 0,
  status: 'PUBLISHED',
  featured: true, // 轮播图通常显示精选内容
});

const posts = computed(() => result.value?.posts || []);

const carouselHeight = computed(() => {
  return `${props.settings.height || 500}px`;
});

const transitionName = computed(() => {
  return props.settings.transitionEffect === 'fade' ? 'fade' : 'slide';
});

// 格式化日期
const formatDate = (date: string) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// 导航方法
const nextSlide = () => {
  if (posts.value.length === 0) return;
  currentIndex.value = (currentIndex.value + 1) % posts.value.length;
};

const prevSlide = () => {
  if (posts.value.length === 0) return;
  currentIndex.value = (currentIndex.value - 1 + posts.value.length) % posts.value.length;
};

const goToSlide = (index: number) => {
  currentIndex.value = index;
};

// 自动播放
const startAutoplay = () => {
  if (!props.settings.autoplay || posts.value.length <= 1) return;
  
  const interval = props.settings.interval || 5000;
  autoplayTimer = setInterval(() => {
    nextSlide();
  }, interval);
};

const stopAutoplay = () => {
  if (autoplayTimer) {
    clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
};

// 监听 posts 变化，启动自动播放
watch(posts, (newPosts) => {
  if (newPosts.length > 0 && props.settings.autoplay) {
    stopAutoplay();
    startAutoplay();
  }
}, { immediate: true });

// 触摸事件处理
const handleTouchStart = (e: TouchEvent) => {
  touchStartX.value = e.touches[0].clientX;
  stopAutoplay(); // 触摸时停止自动播放
};

const handleTouchMove = (e: TouchEvent) => {
  touchEndX.value = e.touches[0].clientX;
};

const handleTouchEnd = () => {
  const diff = touchStartX.value - touchEndX.value;
  const threshold = 50; // 最小滑动距离
  
  if (Math.abs(diff) > threshold) {
    if (diff > 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  }
  
  // 恢复自动播放
  if (props.settings.autoplay) {
    startAutoplay();
  }
};

// 键盘导航
const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowLeft') {
    prevSlide();
  } else if (e.key === 'ArrowRight') {
    nextSlide();
  }
};

onMounted(() => {
  if (props.settings.autoplay) {
    startAutoplay();
  }
  
  // 添加触摸事件监听
  if (carouselRef.value) {
    carouselRef.value.addEventListener('touchstart', handleTouchStart as any);
    carouselRef.value.addEventListener('touchmove', handleTouchMove as any);
    carouselRef.value.addEventListener('touchend', handleTouchEnd);
  }
  
  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  stopAutoplay();
  
  // 移除事件监听
  if (carouselRef.value) {
    carouselRef.value.removeEventListener('touchstart', handleTouchStart as any);
    carouselRef.value.removeEventListener('touchmove', handleTouchMove as any);
    carouselRef.value.removeEventListener('touchend', handleTouchEnd);
  }
  
  window.removeEventListener('keydown', handleKeydown);
});

// 重试处理
const handleRetry = async () => {
  currentIndex.value = 0;
  // Apollo 会自动重新查询
};
</script>


<style scoped lang="scss">
.module-carousel {
  margin-bottom: 3rem;
}

.module-header {
  margin-bottom: 1.5rem;
  
  .module-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--puyu-heading-text);
    margin: 0;
  }
}

.skeleton-carousel {
  height: 500px;
  border-radius: calc(var(--puyu-border-radius) * 2);
  overflow: hidden;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error-state {
  color: #dc2626;
}

.carousel-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: calc(var(--puyu-border-radius) * 2);
  background-color: #f5f5f5;
  touch-action: pan-y; // 允许垂直滚动，但拦截水平滑动
  user-select: none;
}

.carousel-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.carousel-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.carousel-link {
  display: block;
  width: 100%;
  height: 100%;
  position: relative;
  text-decoration: none;
  color: inherit;
}

.carousel-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.6));
  z-index: 1;
}

.carousel-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 3rem 2rem;
  z-index: 2;
  color: white;
  
  @media (max-width: 768px) {
    padding: 2rem 1.5rem;
  }
}

.carousel-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  line-height: 1.3;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
}

.carousel-excerpt {
  font-size: 1.125rem;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  max-width: 600px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  
  @media (max-width: 768px) {
    font-size: 1rem;
    -webkit-line-clamp: 1;
  }
}

.carousel-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  
  .meta-category {
    padding: 0.25rem 0.75rem;
    background-color: var(--puyu-accent-color);
    border-radius: 999px;
    font-weight: 500;
  }
  
  .meta-date {
    opacity: 0.9;
  }
}

// 导航箭头
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--puyu-transition-speed) ease;
  
  svg {
    width: 24px;
    height: 24px;
    color: var(--puyu-heading-text);
  }
  
  &:hover {
    background-color: white;
    transform: translateY(-50%) scale(1.1);
  }
  
  &.prev {
    left: 1.5rem;
  }
  
  &.next {
    right: 1.5rem;
  }
  
  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
    
    svg {
      width: 20px;
      height: 20px;
    }
    
    &.prev {
      left: 1rem;
    }
    
    &.next {
      right: 1rem;
    }
  }
}

// 指示点
.carousel-dots {
  position: absolute;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  gap: 0.5rem;
  
  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.5);
    border: none;
    cursor: pointer;
    transition: all var(--puyu-transition-speed) ease;
    padding: 0;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.8);
    }
    
    &.active {
      background-color: white;
      width: 32px;
      border-radius: 6px;
    }
  }
}

// 过渡动画 - Slide
.slide-enter-active,
.slide-leave-active {
  transition: all 0.5s ease;
}

.slide-enter-from {
  transform: translateX(100%);
}

.slide-leave-to {
  transform: translateX(-100%);
}

// 过渡动画 - Fade
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
