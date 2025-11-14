<template>
  <div class="comment-section">
    <h2 class="section-title">
      评论 <span class="comment-count">({{ totalComments }})</span>
    </h2>

    <!-- 评论表单 -->
    <div v-if="isAuthenticated" class="comment-form-wrapper">
      <CommentForm
        :post-id="postId"
        :parent-id="null"
        @submitted="handleCommentSubmitted"
      />
    </div>
    <div v-else class="login-prompt">
      <p>
        <NuxtLink to="/login" class="login-link">登录</NuxtLink>
        后发表评论
      </p>
    </div>

    <!-- 评论列表 -->
    <div v-if="loading" class="loading">
      <p>加载评论中...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>加载评论失败: {{ error.message }}</p>
    </div>

    <div v-else-if="comments && comments.length > 0" class="comments-list">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        :post-id="postId"
        @reply-submitted="handleCommentSubmitted"
      />
    </div>

    <div v-else class="empty-state">
      <p>暂无评论，快来发表第一条评论吧！</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuthStore } from '~/stores/auth';

interface Props {
  postId: string;
}

const props = defineProps<Props>();

const authStore = useAuthStore();
const isAuthenticated = computed(() => authStore.isAuthenticated);

// GraphQL 查询评论
const COMMENTS_QUERY = gql`
  query PostComments($postId: ID!) {
    comments(postId: $postId) {
      id
      content
      createdAt
      authorId
      replies {
        id
        content
        createdAt
        authorId
      }
    }
  }
`;

const { result, loading, error, refetch } = useQuery(COMMENTS_QUERY, {
  postId: props.postId,
});

const comments = computed(() => result.value?.comments || []);
const totalComments = computed(() => {
  const topLevel = comments.value.length;
  const replies = comments.value.reduce((sum: number, comment: any) => {
    return sum + (comment.replies?.length || 0);
  }, 0);
  return topLevel + replies;
});

// 处理评论提交成功
const handleCommentSubmitted = async () => {
  console.log('评论提交成功，重新加载评论列表...');
  await refetch();
  console.log('评论列表已刷新，当前评论数:', comments.value.length);
};
</script>

<style scoped lang="scss">
.comment-section {
  margin-top: 3rem;
  padding-top: 3rem;
  border-top: 2px solid #eee;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
}

.comment-count {
  color: #999;
  font-size: 1rem;
  font-weight: 400;
}

.comment-form-wrapper {
  margin-bottom: 2rem;
}

.login-prompt {
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 2rem;

  p {
    color: #666;
  }

  .login-link {
    color: var(--accent-color, #3A5F5B);
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }
}

.loading,
.error,
.empty-state {
  padding: 2rem;
  text-align: center;
  color: #666;
}

.error {
  color: #dc2626;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
