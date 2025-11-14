<template>
  <div v-if="series" class="series-navigation puyu-card">
    <div class="series-header">
      <div class="series-icon">📚</div>
      <div class="series-info">
        <h3 class="series-title">{{ series.title }}</h3>
        <p v-if="series.description" class="series-description">{{ series.description }}</p>
      </div>
    </div>
    
    <div class="series-posts">
      <div
        v-for="(item, index) in sortedPosts"
        :key="item.id"
        class="series-post-item"
        :class="{ 'is-current': item.postId === currentPostId }"
      >
        <div class="post-number">{{ index + 1 }}</div>
        <NuxtLink
          v-if="item.post"
          :to="`/posts/${item.post.slug}`"
          class="post-link"
          :class="{ 'is-current': item.postId === currentPostId }"
        >
          <span class="post-title">{{ item.post.title }}</span>
          <span v-if="item.postId === currentPostId" class="current-badge">当前</span>
        </NuxtLink>
      </div>
    </div>
    
    <div class="series-footer">
      <span class="series-count">共 {{ series.postCount }} 篇文章</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  series: {
    id: string;
    title: string;
    description?: string | null;
    postCount: number;
    posts: Array<{
      id: string;
      postId: string;
      order: number;
      post?: {
        id: string;
        title: string;
        slug: string;
      };
    }>;
  };
  currentPostId: string;
}

const props = defineProps<Props>();

const sortedPosts = computed(() => {
  return [...props.series.posts].sort((a, b) => a.order - b.order);
});
</script>

<style scoped lang="scss">
.series-navigation {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.series-header {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  align-items: flex-start;
}

.series-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.series-info {
  flex: 1;
}

.series-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: white;
}

.series-description {
  font-size: 0.9375rem;
  margin: 0;
  opacity: 0.9;
  line-height: 1.5;
}

.series-posts {
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--puyu-border-radius);
  padding: 1rem;
  margin-bottom: 1rem;
  max-height: 300px;
  overflow-y: auto;
}

.series-post-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  &.is-current {
    background: rgba(255, 255, 255, 0.2);
  }
  
  &:hover:not(.is-current) {
    background: rgba(255, 255, 255, 0.1);
  }
}

.post-number {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  font-size: 0.875rem;
  font-weight: 600;
  flex-shrink: 0;
}

.post-link {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-decoration: none;
  color: white;
  
  &:hover .post-title {
    text-decoration: underline;
  }
  
  &.is-current {
    font-weight: 600;
  }
}

.post-title {
  flex: 1;
  font-size: 0.9375rem;
  line-height: 1.5;
}

.current-badge {
  padding: 0.125rem 0.5rem;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
}

.series-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  opacity: 0.9;
}

.series-count {
  // 样式
}

/* 滚动条样式 */
.series-posts::-webkit-scrollbar {
  width: 6px;
}

.series-posts::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.series-posts::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  
  &:hover {
    background: rgba(255, 255, 255, 0.4);
  }
}
</style>
