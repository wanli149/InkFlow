<template>
  <button
    @click="handleLike"
    :disabled="loading || !isAuthenticated"
    class="like-button"
    :class="{ 'is-liked': isLiked, 'is-loading': loading }"
    :title="isAuthenticated ? (isLiked ? '取消点赞' : '点赞') : '请先登录'"
  >
    <svg
      class="like-icon"
      :class="{ 'filled': isLiked }"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        :fill="isLiked ? 'currentColor' : 'none'"
        :stroke="isLiked ? 'none' : 'currentColor'"
        stroke-width="2"
      />
    </svg>
    <span class="like-count">{{ displayCount }}</span>
  </button>
</template>

<script setup lang="ts">
import { useMutation, useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuth } from '~/composables/useAuth';

interface Props {
  postId: string;
  initialCount?: number;
  initialIsLiked?: boolean;
}

const props = defineProps<Props>();

const { isAuthenticated } = useAuth();

// 查询点赞状态
const HAS_USER_LIKED_POST = gql`
  query HasUserLikedPost($postId: ID!) {
    hasUserLikedPost(postId: $postId)
  }
`;

const { result: likeStatusResult, refetch: refetchLikeStatus } = useQuery(
  HAS_USER_LIKED_POST,
  { postId: props.postId },
  () => ({
    enabled: isAuthenticated.value,
  })
);

const isLiked = computed(() => {
  if (props.initialIsLiked !== undefined) {
    return props.initialIsLiked;
  }
  return likeStatusResult.value?.hasUserLikedPost || false;
});

// 点赞 Mutation
const LIKE_POST = gql`
  mutation LikePost($postId: ID!) {
    likePost(postId: $postId) {
      id
      likeCount
    }
  }
`;

const UNLIKE_POST = gql`
  mutation UnlikePost($postId: ID!) {
    unlikePost(postId: $postId) {
      id
      likeCount
    }
  }
`;

const { mutate: likePost, loading: likingPost } = useMutation(LIKE_POST);
const { mutate: unlikePost, loading: unlikingPost } = useMutation(UNLIKE_POST);

const loading = computed(() => likingPost.value || unlikingPost.value);

// 本地点赞数
const localCount = ref(props.initialCount || 0);

const displayCount = computed(() => {
  return localCount.value > 0 ? localCount.value : '';
});

const handleLike = async () => {
  if (!isAuthenticated.value) {
    // 触发登录弹窗
    window.dispatchEvent(new CustomEvent('open-login-modal'));
    return;
  }

  try {
    if (isLiked.value) {
      // 取消点赞
      const result = await unlikePost({ postId: props.postId });
      if (result?.data?.unlikePost) {
        localCount.value = result.data.unlikePost.likeCount;
      }
    } else {
      // 点赞
      const result = await likePost({ postId: props.postId });
      if (result?.data?.likePost) {
        localCount.value = result.data.likePost.likeCount;
      }
    }
    
    // 刷新点赞状态
    await refetchLikeStatus();
  } catch (error: any) {
    console.error('点赞操作失败:', error);
    
    // 显示错误提示
    if (error.message.includes('已经点赞')) {
      alert('您已经点赞过此文章');
    } else if (error.message.includes('未点赞')) {
      alert('您还未点赞此文章');
    } else {
      alert('操作失败，请稍后重试');
    }
  }
};
</script>

<style scoped lang="scss">
.like-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 2px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  background-color: var(--puyu-secondary-background);
  color: var(--puyu-heading-text);
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover:not(:disabled) {
    border-color: var(--puyu-accent-color);
    color: var(--puyu-accent-color);
    transform: translateY(-2px);
    box-shadow: var(--puyu-shadow-intensity);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &.is-liked {
    border-color: var(--puyu-accent-color);
    background-color: var(--puyu-accent-color);
    color: white;
    
    &:hover:not(:disabled) {
      background-color: transparent;
      color: var(--puyu-accent-color);
    }
  }
  
  &.is-loading {
    opacity: 0.7;
  }
}

.like-icon {
  width: 20px;
  height: 20px;
  transition: all 0.3s ease;
  
  &.filled {
    animation: heartbeat 0.3s ease;
  }
}

.like-count {
  min-width: 20px;
  text-align: center;
}

@keyframes heartbeat {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}
</style>
