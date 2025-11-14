<template>
  <div class="widget widget-social-share">
    <h3 class="widget-title">{{ settings.title || '关注我们' }}</h3>
    
    <div class="social-links">
      <a
        v-if="settings.twitter"
        :href="settings.twitter"
        target="_blank"
        rel="noopener noreferrer"
        class="social-link twitter"
        title="Twitter"
      >
        <span class="social-icon">🐦</span>
      </a>
      
      <a
        v-if="settings.github"
        :href="settings.github"
        target="_blank"
        rel="noopener noreferrer"
        class="social-link github"
        title="GitHub"
      >
        <span class="social-icon">💻</span>
      </a>
      
      <a
        v-if="settings.weibo"
        :href="settings.weibo"
        target="_blank"
        rel="noopener noreferrer"
        class="social-link weibo"
        title="微博"
      >
        <span class="social-icon">📱</span>
      </a>
      
      <a
        v-if="settings.wechat"
        @click="showWechatQR"
        class="social-link wechat"
        title="微信"
      >
        <span class="social-icon">💬</span>
      </a>
    </div>
    
    <div v-if="showQR" class="wechat-qr">
      <img :src="settings.wechatQR" alt="微信二维码" />
      <p>扫码关注微信公众号</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  settings: {
    title?: string;
    twitter?: string;
    github?: string;
    weibo?: string;
    wechat?: string;
    wechatQR?: string;
  };
}

defineProps<Props>();

const showQR = ref(false);

const showWechatQR = () => {
  showQR.value = !showQR.value;
};
</script>

<style scoped lang="scss">
.widget-social-share {
  // Widget 基础样式继承
}

.social-links {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background-color: #f5f5f5;
  border-radius: 50%;
  text-decoration: none;
  transition: all var(--puyu-transition-speed) ease;
  cursor: pointer;
  
  &:hover {
    background-color: var(--puyu-accent-color);
    transform: translateY(-2px);
    
    .social-icon {
      transform: scale(1.1);
    }
  }
}

.social-icon {
  font-size: 1.5rem;
  transition: transform var(--puyu-transition-speed) ease;
}

.wechat-qr {
  margin-top: 1rem;
  padding: 1rem;
  background-color: #f9f9f9;
  border-radius: var(--puyu-border-radius);
  text-align: center;
  
  img {
    max-width: 150px;
    height: auto;
    border-radius: var(--puyu-border-radius);
  }
  
  p {
    margin: 0.5rem 0 0 0;
    font-size: 0.875rem;
    color: #666;
  }
}
</style>
