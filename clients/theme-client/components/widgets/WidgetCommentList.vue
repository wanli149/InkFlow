<template>
  <div class="widget widget-comment-list">
    <h3 class="widget-title">{{ settings.title || '最新评论' }}</h3>

    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>

    <ul v-else-if="comments.length > 0" class="comment-list">
      <li v-for="comment in comments" :key="comment.id" class="comment-item">
        <div class="comment-header">
          <img
            :src="comment.authorAvatar || '/default-avatar.png'"
            :alt="comment.authorName"
            class="comment-avatar"
          />
          <div class="comment-meta">
            <span class="comment-author">{{ comment.authorName || '匿名用户' }}</span>
            <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
          </div>
        </div>

        <p class="comment-content">{{ truncateContent(comment.content) }}</p>

        <NuxtLink 
          v-if="comment.post" 
          :to="`/${comment.post.slug}#comment-${comment.id}`" 
          class="comment-link"
        >
          查看文章 →
        </NuxtLink>
      </li>
    </ul>

    <div v-else class="empty-state">
      <p>暂无评论</p>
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
    status?: 'APPROVED' | 'PENDING' | 'ALL';
    maxLength?: number;
  };
}

const props = defineProps<Props>();

const GET_COMMENTS = gql`
  query GetRecentComments($limit: Int, $status: CommentStatus) {
    comments(limit: $limit, status: $status) {
      id
      content
      createdAt
      postId
      authorId
      authorName
      authorAvatar
      post {
        id
        title
        slug
      }
    }
  }
`;

const { result, loading, error } = useQuery(GET_COMMENTS, {
  limit: props.settings.limit || 5,
  status: props.settings.status === 'ALL' ? null : props.settings.status || 'APPROVED',
});

const comments = computed(() => result.value?.comments || []);

const truncateContent = (content: string) => {
  const maxLength = props.settings.maxLength || 80;
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength) + '...';
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;

  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  });
};
</script>

<style scoped lang="scss">
.widget-comment-list {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error,
.empty-state {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.comment-item {
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  background: #f8f8f8;
  border-radius: 8px;
  transition: all var(--puyu-transition-speed) ease;

  &:last-child {
    margin-bottom: 0;
  }

  &:hover {
    background: #f0f0f0;
    transform: translateX(2px);
  }
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.comment-avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.comment-meta {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  flex: 1;
  min-width: 0;
}

.comment-author {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--puyu-heading-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.comment-time {
  font-size: 0.75rem;
  color: #999;
}

.comment-content {
  font-size: 0.875rem;
  line-height: 1.5;
  color: #666;
  margin: 0 0 0.5rem 0;
  word-break: break-word;
}

.comment-link {
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  color: var(--puyu-accent-color);
  text-decoration: none;
  transition: all var(--puyu-transition-speed) ease;

  &:hover {
    color: #2d4a47;
    transform: translateX(2px);
  }
}
</style>
