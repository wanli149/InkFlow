<template>
  <div class="widget widget-social-follow">
    <h3 class="widget-title">{{ settings.title || '关注我们' }}</h3>

    <div class="social-links">
      <a
        v-for="social in socialLinks"
        :key="social.platform"
        :href="social.url"
        target="_blank"
        rel="noopener noreferrer"
        class="social-item"
        :style="{ '--social-color': social.color }"
      >
        <div class="social-icon">
          <span class="icon-text">{{ social.icon }}</span>
        </div>
        <div class="social-info">
          <span class="social-name">{{ social.name }}</span>
          <span v-if="settings.showFollowerCount && social.followers" class="social-count">
            {{ formatCount(social.followers) }} 关注者
          </span>
        </div>
        <svg class="arrow-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
interface SocialLink {
  platform: string;
  name: string;
  url: string;
  icon: string;
  color: string;
  followers?: number;
}

interface Props {
  settings: {
    title?: string;
    showFollowerCount?: boolean;
    links?: SocialLink[];
  };
}

const props = defineProps<Props>();

const defaultSocialLinks: SocialLink[] = [
  {
    platform: 'wechat',
    name: '微信公众号',
    url: '#',
    icon: '💬',
    color: '#07C160',
    followers: 1200,
  },
  {
    platform: 'weibo',
    name: '新浪微博',
    url: '#',
    icon: '📱',
    color: '#E6162D',
    followers: 3500,
  },
  {
    platform: 'twitter',
    name: 'Twitter',
    url: '#',
    icon: '🐦',
    color: '#1DA1F2',
    followers: 850,
  },
  {
    platform: 'github',
    name: 'GitHub',
    url: '#',
    icon: '💻',
    color: '#181717',
    followers: 420,
  },
  {
    platform: 'bilibili',
    name: 'Bilibili',
    url: '#',
    icon: '📺',
    color: '#00A1D6',
    followers: 2100,
  },
];

const socialLinks = computed(() => props.settings.links || defaultSocialLinks);

const formatCount = (count: number) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
};
</script>

<style scoped lang="scss">
.widget-social-follow {
  // Widget 基础样式继承
}

.social-links {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.social-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem;
  background: #f8f8f8;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: all var(--puyu-transition-speed) ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--social-color);
    transform: scaleY(0);
    transition: transform var(--puyu-transition-speed) ease;
  }

  &:hover {
    background: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateX(4px);

    &::before {
      transform: scaleY(1);
    }

    .social-icon {
      background: var(--social-color);
      transform: scale(1.1);

      .icon-text {
        transform: scale(1.2);
      }
    }

    .arrow-icon {
      opacity: 1;
      transform: translateX(0);
    }
  }
}

.social-icon {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  flex-shrink: 0;
  transition: all var(--puyu-transition-speed) ease;

  .icon-text {
    font-size: 1.25rem;
    transition: transform var(--puyu-transition-speed) ease;
  }
}

.social-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.social-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--puyu-heading-text);
}

.social-count {
  font-size: 0.75rem;
  color: #999;
}

.arrow-icon {
  width: 1rem;
  height: 1rem;
  color: #ccc;
  flex-shrink: 0;
  opacity: 0;
  transform: translateX(-4px);
  transition: all var(--puyu-transition-speed) ease;
}
</style>
