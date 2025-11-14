<template>
  <div class="comment-item">
    <div class="comment-header">
      <div class="author-info">
        <div class="author-avatar">
          <div class="avatar-placeholder">
            {{ getAuthorInitial(comment.authorId) }}
          </div>
        </div>
        <div class="author-details">
          <span class="author-name">{{ getAuthorName(comment.authorId) }}</span>
          <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
        </div>
      </div>
    </div>

    <div class="comment-content">
      {{ comment.content }}
    </div>

    <div class="comment-actions">
      <button
        v-if="isAuthenticated"
        class="reply-button"
        @click="toggleReplyForm"
      >
        回复
      </button>
    </div>

    <!-- 回复表单 -->
    <div v-if="showReplyForm" class="reply-form">
      <CommentForm
        :post-id="postId"
        :parent-id="comment.id"
        placeholder="写下你的回复..."
        @submitted="handleReplySubmitted"
        @cancel="toggleReplyForm"
      />
    </div>

    <!-- 回复列表 -->
    <div v-if="comment.replies && comment.replies.length > 0" class="replies-list">
      <div
        v-for="reply in comment.replies"
        :key="reply.id"
        class="reply-item"
      >
        <div class="comment-header">
          <div class="author-info">
            <div class="author-avatar small">
              <div class="avatar-placeholder">
                {{ getAuthorInitial(reply.authorId) }}
              </div>
            </div>
            <div class="author-details">
              <span class="author-name">{{ getAuthorName(reply.authorId) }}</span>
              <span class="comment-date">{{ formatDate(reply.createdAt) }}</span>
            </div>
          </div>
        </div>
        <div class="comment-content">
          {{ reply.content }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '~/stores/auth';

interface Props {
  comment: any;
  postId: string;
}

interface Emits {
  (e: 'reply-submitted'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const authStore = useAuthStore();
const isAuthenticated = computed(() => authStore.isAuthenticated);

const showReplyForm = ref(false);

const toggleReplyForm = () => {
  showReplyForm.value = !showReplyForm.value;
};

const handleReplySubmitted = () => {
  showReplyForm.value = false;
  emit('reply-submitted');
};

const formatDate = (date: string) => {
  const now = new Date();
  const commentDate = new Date(date);
  const diffMs = now.getTime() - commentDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins} 分钟前`;
  if (diffHours < 24) return `${diffHours} 小时前`;
  if (diffDays < 7) return `${diffDays} 天前`;

  return commentDate.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// 临时方案：从 authorId 生成显示名称
const getAuthorName = (authorId: string) => {
  return `用户${authorId.substring(0, 8)}`;
};

const getAuthorInitial = (authorId: string) => {
  return authorId.charAt(0).toUpperCase();
};
</script>

<style scoped lang="scss">
.comment-item {
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.comment-header {
  margin-bottom: 0.75rem;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.author-avatar {
  flex-shrink: 0;

  img,
  .avatar-placeholder {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }

  &.small {
    img,
    .avatar-placeholder {
      width: 32px;
      height: 32px;
    }

    .avatar-placeholder {
      font-size: 0.875rem;
    }
  }

  .avatar-placeholder {
    background: var(--accent-color, #3A5F5B);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    font-weight: 600;
  }
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.author-name {
  font-weight: 600;
  font-size: 0.875rem;
}

.comment-date {
  font-size: 0.75rem;
  color: #999;
}

.comment-content {
  color: #374151;
  line-height: 1.6;
  font-size: 0.875rem;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.comment-actions {
  margin-top: 0.75rem;
  display: flex;
  gap: 1rem;
}

.reply-button {
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  color: var(--accent-color, #3A5F5B);
  background: transparent;
  border: 1px solid var(--accent-color, #3A5F5B);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--accent-color, #3A5F5B);
    color: white;
  }
}

.reply-form {
  margin-top: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 6px;
}

.replies-list {
  margin-top: 1rem;
  padding-left: 2rem;
  border-left: 2px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reply-item {
  padding: 1rem;
  background: #f9fafb;
  border-radius: 6px;
}
</style>
