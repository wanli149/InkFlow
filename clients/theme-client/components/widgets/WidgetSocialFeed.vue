<template>
  <div class="widget widget-social-feed">
    <h3 class="widget-title">{{ settings.title || '社交动态' }}</h3>

    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>

    <div v-else class="feed-container">
      <div class="feed-tabs">
        <button
          v-for="platform in platforms"
          :key="platform"
          @click="activePlatform = platform"
          :class="{ active: activePlatform === platform }"
          class="tab-button"
        >
          {{ getPlatformName(platform) }}
        </button>
      </div>

      <ul class="feed-list">
        <li v-for="item in currentFeed" :key="item.id" class="feed-item">
          <div class="feed-header">
            <img :src="item.avatar" :alt="item.author" class="feed-avatar" />
            <div class="feed-meta">
              <span class="feed-author">{{ item.author }}</span>
              <span class="feed-time">{{ formatTime(item.timestamp) }}</span>
            </div>
          </div>

          <p class="feed-content">{{ item.content }}</p>

          <div v-if="item.image" class="feed-image">
            <img :src="item.image" :alt="item.content" />
          </div>

          <div class="feed-actions">
            <span class="action-item">❤️ {{ item.likes }}</span>
            <span class="action-item">💬 {{ item.comments }}</span>
            <span class="action-item">🔄 {{ item.shares }}</span>
          </div>

          <a :href="item.url" target="_blank" rel="noopener noreferrer" class="feed-link">
            查看详情 →
          </a>
        </li>
      </ul>

      <button v-if="settings.autoRefresh" @click="refreshFeed" class="refresh-button">
        <svg class="refresh-icon" :class="{ spinning: refreshing }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        刷新动态
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface FeedItem {
  id: string;
  platform: string;
  author: string;
  avatar: string;
  content: string;
  image?: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  url: string;
}

interface Props {
  settings: {
    title?: string;
    platforms?: string[];
    limit?: number;
    autoRefresh?: boolean;
    refreshInterval?: number;
  };
}

const props = defineProps<Props>();

const loading = ref(false);
const error = ref(false);
const refreshing = ref(false);
const activePlatform = ref('twitter');

const platforms = computed(() => props.settings.platforms || ['twitter', 'weibo']);

// 模拟数据（实际应该从API获取）
const mockFeed: FeedItem[] = [
  {
    id: '1',
    platform: 'twitter',
    author: 'InkFlow',
    avatar: '/default-avatar.png',
    content: '刚刚发布了新文章《如何构建现代化的博客系统》，欢迎阅读！',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    likes: 42,
    comments: 8,
    shares: 15,
    url: '#',
  },
  {
    id: '2',
    platform: 'weibo',
    author: 'InkFlow官方',
    avatar: '/default-avatar.png',
    content: '感谢大家的支持！我们的用户数突破10000了！🎉',
    image: '/celebration.jpg',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    likes: 128,
    comments: 23,
    shares: 45,
    url: '#',
  },
];

const currentFeed = computed(() => {
  return mockFeed
    .filter(item => item.platform === activePlatform.value)
    .slice(0, props.settings.limit || 5);
});

const getPlatformName = (platform: string) => {
  const names: Record<string, string> = {
    twitter: 'Twitter',
    weibo: '微博',
    facebook: 'Facebook',
  };
  return names[platform] || platform;
};

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;

  return date.toLocaleDateString('zh-CN');
};

const refreshFeed = async () => {
  refreshing.value = true;
  // 模拟刷新
  await new Promise(resolve => setTimeout(resolve, 1000));
  refreshing.value = false;
};

// 自动刷新
if (props.settings.autoRefresh) {
  const interval = props.settings.refreshInterval || 60000;
  setInterval(refreshFeed, interval);
}
</script>

<style scoped lang="scss">
.widget-social-feed {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.feed-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.feed-tabs {
  display: flex;
  gap: 0.5rem;
  padding: 0.25rem;
  background: #f5f5f5;
  border-radius: 6px;

  .tab-button {
    flex: 1;
    padding: 0.375rem 0.75rem;
    background: transparent;
    border: none;
    border-radius: 4px;
    font-size: 0.875rem;
    color: #666;
    cursor: pointer;
    transition: all var(--puyu-transition-speed) ease;

    &.active {
      background: white;
      color: var(--puyu-accent-color);
      font-weight: 500;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
  }
}

.feed-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.feed-item {
  padding: 0.875rem;
  background: #f8f8f8;
  border-radius: 8px;
}

.feed-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.feed-avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  object-fit: cover;
}

.feed-meta {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.feed-author {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--puyu-heading-text);
}

.feed-time {
  font-size: 0.75rem;
  color: #999;
}

.feed-content {
  font-size: 0.875rem;
  line-height: 1.6;
  color: #666;
  margin: 0 0 0.75rem 0;
}

.feed-image {
  margin-bottom: 0.75rem;
  border-radius: 6px;
  overflow: hidden;

  img {
    width: 100%;
    height: auto;
    display: block;
  }
}

.feed-actions {
  display: flex;
  gap: 1rem;
  padding: 0.5rem 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  margin-bottom: 0.5rem;

  .action-item {
    font-size: 0.75rem;
    color: #999;
  }
}

.feed-link {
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

.refresh-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #666;
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  &:hover {
    border-color: var(--puyu-accent-color);
    color: var(--puyu-accent-color);
  }

  .refresh-icon {
    width: 1rem;
    height: 1rem;

    &.spinning {
      animation: spin 1s linear infinite;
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
</style>
