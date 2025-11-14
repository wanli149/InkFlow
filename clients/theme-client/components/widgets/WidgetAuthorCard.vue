<template>
  <div class="widget widget-author-card">
    <h3 v-if="settings.title" class="widget-title">{{ settings.title }}</h3>

    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>

    <div v-else-if="author" class="author-card">
      <div class="author-avatar">
        <img
          :src="author.avatar || '/default-avatar.png'"
          :alt="author.username"
          class="avatar-image"
        />
      </div>

      <div class="author-info">
        <h4 class="author-name">{{ author.username }}</h4>
        <p v-if="author.bio" class="author-bio">{{ author.bio }}</p>

        <div class="author-stats">
          <div class="stat-item">
            <span class="stat-value">{{ author.postCount || 0 }}</span>
            <span class="stat-label">文章</span>
          </div>
          <div v-if="settings.showFollowers" class="stat-item">
            <span class="stat-value">{{ author.followerCount || 0 }}</span>
            <span class="stat-label">粉丝</span>
          </div>
        </div>

        <div v-if="author.socialLinks && settings.showSocial" class="author-social">
          <a
            v-for="(link, platform) in author.socialLinks"
            :key="String(platform)"
            :href="link"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            :title="String(platform)"
          >
            <span class="social-icon">{{ getSocialIcon(String(platform)) }}</span>
          </a>
        </div>

        <button v-if="settings.showFollowButton && !isCurrentUser" class="follow-button">
          关注
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    authorId?: string; // 指定作者ID，不指定则显示当前文章作者
    showFollowers?: boolean;
    showSocial?: boolean;
    showFollowButton?: boolean;
  };
}

const props = defineProps<Props>();

const GET_AUTHOR = gql`
  query GetAuthor($id: ID!) {
    user(id: $id) {
      id
      username
      email
      avatar
      bio
      postCount
      followerCount
      socialLinks
    }
  }
`;

const { result, loading, error } = useQuery(
  GET_AUTHOR,
  () => ({
    id: props.settings.authorId || 'current-author-id', // 需要从上下文获取
  }),
  () => ({
    enabled: !!props.settings.authorId,
  })
);

const author = computed(() => result.value?.user);
const isCurrentUser = ref(false); // 需要从auth状态判断

const getSocialIcon = (platform: string) => {
  const icons: Record<string, string> = {
    twitter: '🐦',
    github: '💻',
    weibo: '📱',
    wechat: '💬',
    email: '📧',
  };
  return icons[platform.toLowerCase()] || '🔗';
};
</script>

<style scoped lang="scss">
.widget-author-card {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.author-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1rem;
}

.author-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--puyu-accent-color);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  .avatar-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.author-info {
  width: 100%;
}

.author-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--puyu-heading-text);
  margin: 0 0 0.5rem 0;
}

.author-bio {
  font-size: 0.875rem;
  color: #666;
  line-height: 1.5;
  margin: 0 0 1rem 0;
}

.author-stats {
  display: flex;
  justify-content: center;
  gap: 2rem;
  padding: 1rem 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;

  .stat-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .stat-value {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--puyu-accent-color);
  }

  .stat-label {
    font-size: 0.75rem;
    color: #999;
  }
}

.author-social {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1rem;

  .social-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: #f5f5f5;
    text-decoration: none;
    transition: all var(--puyu-transition-speed) ease;

    .social-icon {
      font-size: 1rem;
    }

    &:hover {
      background: var(--puyu-accent-color);
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }
  }
}

.follow-button {
  margin-top: 1rem;
  padding: 0.5rem 1.5rem;
  background: var(--puyu-accent-color);
  color: white;
  border: none;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  &:hover {
    background: #2d4a47;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
}
</style>
