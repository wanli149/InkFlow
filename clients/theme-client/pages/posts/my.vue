<template>
  <div class="my-posts-page">
    <div class="puyu-content">
      <div class="page-header">
        <h1>我的文章</h1>
        <NuxtLink to="/posts/create" class="puyu-button">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="button-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          写文章
        </NuxtLink>
      </div>

      <!-- 筛选标签 -->
      <div class="filter-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.value"
          @click="currentTab = tab.value"
          class="tab-button"
          :class="{ active: currentTab === tab.value }"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <p>加载失败: {{ error.message }}</p>
      </div>

      <!-- 文章列表 -->
      <div v-else-if="filteredPosts.length > 0" class="posts-list">
        <div 
          v-for="post in filteredPosts" 
          :key="post.id"
          class="post-card puyu-card"
        >
          <div class="post-content">
            <h3 class="post-title">
              <NuxtLink :to="`/posts/${post.id}`">
                {{ post.title }}
              </NuxtLink>
            </h3>
            
            <p v-if="post.excerpt" class="post-excerpt">
              {{ post.excerpt }}
            </p>

            <div class="post-meta">
              <span class="meta-item">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="meta-icon">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                {{ formatDate(post.createdAt) }}
              </span>
              
              <span class="meta-item">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="meta-icon">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {{ post.viewCount || 0 }} 次浏览
              </span>

              <span class="status-badge" :class="post.status.toLowerCase()">
                {{ getStatusText(post.status) }}
              </span>
            </div>
          </div>

          <div class="post-actions">
            <NuxtLink 
              :to="`/posts/${post.id}/edit`" 
              class="action-button edit"
              title="编辑"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </NuxtLink>

            <button 
              @click="deletePost(post.id)" 
              class="action-button delete"
              title="删除"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        <h3>还没有文章</h3>
        <p>开始创作你的第一篇文章吧</p>
        <NuxtLink to="/posts/create" class="puyu-button">
          写文章
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuery, useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

definePageMeta({
  title: '我的文章',
  middleware: 'auth',
});

// 标签页
const tabs = [
  { label: '全部', value: 'all' },
  { label: '已发布', value: 'PUBLISHED' },
  { label: '草稿', value: 'DRAFT' },
];

const currentTab = ref('all');

const GET_MY_POSTS = gql`
  query GetMyPosts($authorId: ID!) {
    postsByAuthor(authorId: $authorId) {
      id
      title
      excerpt
      status
      viewCount
      createdAt
      updatedAt
    }
  }
`;

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;

const { user } = useAuth();
const { result, loading, error, refetch } = useQuery(GET_MY_POSTS, () => ({
  authorId: user.value?.id,
}), {
  enabled: !!user.value?.id,
});
const { mutate: deletePostMutation } = useMutation(DELETE_POST);

const posts = computed(() => result.value?.postsByAuthor || []);

const filteredPosts = computed(() => {
  if (currentTab.value === 'all') {
    return posts.value;
  }
  return posts.value.filter((post: any) => post.status === currentTab.value);
});

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    PUBLISHED: '已发布',
    DRAFT: '草稿',
    ARCHIVED: '已归档',
  };
  return statusMap[status] || status;
};

const deletePost = async (postId: string) => {
  if (!confirm('确定要删除这篇文章吗？此操作不可恢复。')) {
    return;
  }

  try {
    await deletePostMutation({ id: postId });
    
    // 重新加载列表
    await refetch();
    alert('文章已删除');
  } catch (err: any) {
    alert(err.message || '删除失败，请重试');
    console.error('Delete post error:', err);
  }
};
</script>

<style scoped lang="scss">
.my-posts-page {
  padding: 2rem 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0;
    color: var(--puyu-heading-text);
  }
  
  .puyu-button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .button-icon {
      width: 1.25rem;
      height: 1.25rem;
    }
  }
}

.filter-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--puyu-border-color);
}

.tab-button {
  padding: 0.75rem 1.5rem;
  border: none;
  background: none;
  color: #666;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  transition: all var(--puyu-transition-speed) ease;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--puyu-accent-color);
    transform: scaleX(0);
    transition: transform var(--puyu-transition-speed) ease;
  }
  
  &:hover {
    color: var(--puyu-accent-color);
  }
  
  &.active {
    color: var(--puyu-accent-color);
    
    &::after {
      transform: scaleX(1);
    }
  }
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid rgba(58, 95, 91, 0.1);
    border-top-color: var(--puyu-accent-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
  }
  
  p {
    color: #666;
    font-size: 0.9375rem;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.post-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 2rem;
  padding: 1.5rem;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

.post-content {
  flex: 1;
  min-width: 0;
}

.post-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
  
  a {
    color: var(--puyu-heading-text);
    text-decoration: none;
    transition: color var(--puyu-transition-speed) ease;
    
    &:hover {
      color: var(--puyu-accent-color);
    }
  }
}

.post-excerpt {
  color: #666;
  font-size: 0.9375rem;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: #888;
  font-size: 0.875rem;
  
  .meta-icon {
    width: 1rem;
    height: 1rem;
  }
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  
  &.published {
    background: #10b981;
    color: white;
  }
  
  &.draft {
    background: #f59e0b;
    color: white;
  }
  
  &.archived {
    background: #6b7280;
    color: white;
  }
}

.post-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.action-button {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--puyu-border-color);
  border-radius: 8px;
  background: var(--puyu-secondary-background);
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;
  text-decoration: none;
  
  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
  
  &.edit {
    color: var(--puyu-accent-color);
    
    &:hover {
      background: rgba(58, 95, 91, 0.1);
      border-color: var(--puyu-accent-color);
    }
  }
  
  &.delete {
    color: #dc2626;
    
    &:hover {
      background: rgba(220, 38, 38, 0.1);
      border-color: #dc2626;
    }
  }
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  
  .empty-icon {
    width: 4rem;
    height: 4rem;
    color: #ccc;
    margin: 0 auto 1.5rem;
  }
  
  h3 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--puyu-heading-text);
    margin: 0 0 0.5rem 0;
  }
  
  p {
    color: #666;
    font-size: 0.9375rem;
    margin: 0 0 2rem 0;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .post-card {
    flex-direction: column;
    gap: 1rem;
  }
  
  .post-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
