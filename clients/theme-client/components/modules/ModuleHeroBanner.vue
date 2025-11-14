<template>
  <ErrorBoundary
    title="横幅加载失败"
    message="无法加载横幅内容"
    :show-retry="false"
  >
    <div 
      class="module-hero-banner" 
      :class="[`height-${settings.height || 'medium'}`, `align-${settings.alignment || 'center'}`]"
      :style="bannerStyle"
    >
    <!-- 背景视频（如果有） -->
    <video 
      v-if="settings.backgroundVideo" 
      class="hero-video"
      autoplay
      loop
      muted
      playsinline
    >
      <source :src="settings.backgroundVideo" type="video/mp4">
    </video>
    
    <!-- 遮罩层 -->
    <div class="hero-overlay" :style="overlayStyle"></div>
    
    <!-- 内容区 -->
    <div class="hero-content">
      <h1 v-if="settings.title" class="hero-title">{{ settings.title }}</h1>
      <p v-if="settings.subtitle" class="hero-subtitle">{{ settings.subtitle }}</p>
      
      <!-- CTA 按钮 -->
      <div v-if="settings.ctaButtons && settings.ctaButtons.length" class="hero-buttons">
        <NuxtLink
          v-for="(button, index) in settings.ctaButtons"
          :key="index"
          :to="button.link"
          class="hero-button"
          :class="`button-${button.style || 'primary'}`"
        >
          {{ button.text }}
        </NuxtLink>
      </div>
      
      <!-- 向下滚动提示 -->
      <div v-if="settings.showScrollIndicator" class="scroll-indicator">
        <div class="scroll-arrow"></div>
      </div>
    </div>
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import ErrorBoundary from '~/components/ErrorBoundary.vue';
interface Props {
  settings: {
    title?: string;
    subtitle?: string;
    backgroundImage?: string;
    backgroundVideo?: string;
    overlayOpacity?: number;
    height?: 'small' | 'medium' | 'large' | 'fullscreen';
    alignment?: 'left' | 'center' | 'right';
    ctaButtons?: Array<{
      text: string;
      link: string;
      style?: 'primary' | 'secondary';
    }>;
    showScrollIndicator?: boolean;
  };
}

const props = defineProps<Props>();

const bannerStyle = computed(() => {
  const styles: Record<string, string> = {};
  
  if (props.settings.backgroundImage) {
    styles.backgroundImage = `url(${props.settings.backgroundImage})`;
  }
  
  return styles;
});

const overlayStyle = computed(() => {
  const opacity = props.settings.overlayOpacity ?? 0.3;
  return {
    backgroundColor: `rgba(0, 0, 0, ${opacity})`,
  };
});
</script>

<style scoped lang="scss">
.module-hero-banner {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  overflow: hidden;
  margin-bottom: 3rem;
  
  // 高度变体
  &.height-small {
    min-height: 300px;
  }
  
  &.height-medium {
    min-height: 500px;
  }
  
  &.height-large {
    min-height: 700px;
  }
  
  &.height-fullscreen {
    min-height: 100vh;
  }
  
  // 对齐方式
  &.align-left .hero-content {
    text-align: left;
    align-items: flex-start;
  }
  
  &.align-center .hero-content {
    text-align: center;
    align-items: center;
  }
  
  &.align-right .hero-content {
    text-align: right;
    align-items: flex-end;
  }
}

.hero-video {
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  z-index: 0;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero-title {
  font-size: 3rem;
  font-weight: 700;
  color: white;
  margin: 0;
  line-height: 1.2;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
}

.hero-subtitle {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  line-height: 1.6;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    font-size: 1rem;
  }
}

.hero-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  
  .align-center & {
    justify-content: center;
  }
  
  .align-right & {
    justify-content: flex-end;
  }
}

.hero-button {
  padding: 0.875rem 2rem;
  border-radius: var(--puyu-border-radius);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  transition: all var(--puyu-transition-speed) ease;
  display: inline-block;
  
  &.button-primary {
    background-color: var(--puyu-accent-color);
    color: white;
    border: 2px solid var(--puyu-accent-color);
    
    &:hover {
      background-color: transparent;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
  }
  
  &.button-secondary {
    background-color: transparent;
    color: white;
    border: 2px solid white;
    
    &:hover {
      background-color: white;
      color: var(--puyu-accent-color);
      transform: translateY(-2px);
    }
  }
}

.scroll-indicator {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  animation: bounce 2s infinite;
}

.scroll-arrow {
  width: 24px;
  height: 24px;
  border-left: 2px solid white;
  border-bottom: 2px solid white;
  transform: rotate(-45deg);
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateX(-50%) translateY(0);
  }
  40% {
    transform: translateX(-50%) translateY(-10px);
  }
  60% {
    transform: translateX(-50%) translateY(-5px);
  }
}
</style>
