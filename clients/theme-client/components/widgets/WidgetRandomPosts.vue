<template>
  <div class="widget widget-random-posts">
    <div class="widget-header">
      <h3 class="widget-title">{{ settings.title || '随机推荐' }}</h3>
      <button @click="refreshPosts" class="refresh-button" title="换一批">
        <svg class="refresh-icon" :class="{ spinning: refreshing }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>

    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>

    <ul v-else-if="randomPosts.length > 0" class="posts-list">
      <li v-for="post in randomPosts" :key="post.id" class="post-item">
        <NuxtLink :to="`/${post.slug}`" class="post-link">
          <img
            v-if="settings.showThumbnail && post.featuredImage"
            :src="post.featuredImage"
            :alt="post.title"
            class="post-thumbnail"
          />
          <div class="post-content">
            <span class="post-title">{{ post.title }}</span>
            <div class="post-meta">
              <span class="post-views">👁 {{ post.viewCount || 0 }}</span>
            </div>
          </div>
        </NuxtLink>
      </li>
    </ul>

    <div v-else class="empty-state">
      <p>暂无文章</p>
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
    showThumbnail?: boolean;
    categoryId?: string;
    tagId?: string;
    excludeIds?: string[];
  };
}

const props = defineProps<Props>();

const GET_POSTS = gql`
  query GetRandomPosts($limit: Int, $categoryId: ID) {
    posts(limit: $limit, categoryId: $categoryId, status: PUBLISHED) {
      id
      title
      slug
      featuredImage
      viewCount
    }
  }
`;

const { result, loading, error, refetch } = useQuery(GET_POSTS, {
  limit: 100, // 获取更多文章用于随机选择
  categoryId: props.settings.categoryId,
  // 注意：tagId 参数后端暂不支持，需要在前端过滤
});

const refreshing = ref(false);
const selectedIndices = ref<Set<number>>(new Set());

const allPosts = computed(() => {
  let posts = result.value?.posts || [];

  // 排除指定的文章
  if (props.settings.excludeIds && props.settings.excludeIds.length > 0) {
    posts = posts.filter((post: any) => !props.settings.excludeIds!.includes(post.id));
  }

  return posts;
});

const randomPosts = computed(() => {
  const posts = allPosts.value;
  if (posts.length === 0) return [];

  const limit = props.settings.limit || 5;
  const count = Math.min(limit, posts.length);

  // 如果文章数量少于需要的数量，直接返回所有文章
  if (posts.length <= count) {
    return posts;
  }

  // 随机选择不重复的文章
  const selected: any[] = [];
  const indices = new Set<number>();

  while (selected.length < count) {
    const randomIndex = Math.floor(Math.random() * posts.length);
    if (!indices.has(randomIndex) && !selectedIndices.value.has(randomIndex)) {
      indices.add(randomIndex);
      selected.push(posts[randomIndex]);
    }
  }

  // 更新已选择的索引，避免下次刷新时重复
  selectedIndices.value = indices;

  return selected;
});

const refreshPosts = async () => {
  refreshing.value = true;

  // 如果所有文章都已经显示过，重置选择
  if (selectedIndices.value.size >= allPosts.value.length - (props.settings.limit || 5)) {
    selectedIndices.value.clear();
  }

  // 触发重新计算
  await new Promise(resolve => setTimeout(resolve, 500));
  refreshing.value = false;

  // 强制重新计算
  const temp = selectedIndices.value;
  selectedIndices.value = new Set();
  await nextTick();
  selectedIndices.value = temp;
};
</script>

<style scoped lang="scss">
.widget-random-posts {
  // Widget 基础样式继承
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.widget-title {
  margin: 0;
}

.refresh-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  .refresh-icon {
    width: 1rem;
    height: 1rem;
    color: #666;
    transition: transform var(--puyu-transition-speed) ease;

    &.spinning {
      animation: spin 0.5s linear;
    }
  }

  &:hover {
    border-color: var(--puyu-accent-color);
    background: rgba(58, 95, 91, 0.05);

    .refresh-icon {
      color: var(--puyu-accent-color);
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.widget-loading,
.widget-error,
.empty-state {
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
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
  transition: transform var(--puyu-transition-speed) ease;
}

.post-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  min-width: 0;
}

.post-title {
  font-size: 0.9375rem;
  line-height: 1.4;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #999;
}

.post-category {
  padding: 0.125rem 0.5rem;
  background: rgba(58, 95, 91, 0.1);
  color: var(--puyu-accent-color);
  border-radius: 4px;
  font-weight: 500;
}

.post-views {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
