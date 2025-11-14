<template>
  <div class="skeleton-loader" :class="variant">
    <!-- 文章卡片骨架 -->
    <div v-if="variant === 'post-card'" class="skeleton-post-card">
      <div class="skeleton-image"></div>
      <div class="skeleton-content">
        <div class="skeleton-title"></div>
        <div class="skeleton-text"></div>
        <div class="skeleton-text short"></div>
        <div class="skeleton-meta">
          <div class="skeleton-avatar"></div>
          <div class="skeleton-text tiny"></div>
        </div>
      </div>
    </div>
    
    <!-- 文章列表骨架 -->
    <div v-else-if="variant === 'post-list'" class="skeleton-post-list">
      <div class="skeleton-title"></div>
      <div class="skeleton-text"></div>
      <div class="skeleton-meta">
        <div class="skeleton-text tiny"></div>
        <div class="skeleton-text tiny"></div>
      </div>
    </div>
    
    <!-- Hero Banner 骨架 -->
    <div v-else-if="variant === 'hero'" class="skeleton-hero">
      <div class="skeleton-hero-content">
        <div class="skeleton-title large"></div>
        <div class="skeleton-text"></div>
        <div class="skeleton-buttons">
          <div class="skeleton-button"></div>
          <div class="skeleton-button"></div>
        </div>
      </div>
    </div>
    
    <!-- Carousel 骨架 -->
    <div v-else-if="variant === 'carousel'" class="skeleton-carousel">
      <div class="skeleton-carousel-image"></div>
      <div class="skeleton-carousel-content">
        <div class="skeleton-title"></div>
        <div class="skeleton-text"></div>
      </div>
    </div>
    
    <!-- 通用骨架 -->
    <div v-else class="skeleton-generic">
      <div class="skeleton-title"></div>
      <div class="skeleton-text"></div>
      <div class="skeleton-text"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  variant?: 'post-card' | 'post-list' | 'hero' | 'carousel' | 'generic';
}

defineProps<Props>();
</script>

<style scoped lang="scss">
.skeleton-loader {
  // 移除整体 pulse 动画，使用更精细的 shimmer 效果
}

// 基础骨架元素
.skeleton-image,
.skeleton-title,
.skeleton-text,
.skeleton-button,
.skeleton-avatar,
.skeleton-hero-content,
.skeleton-carousel-image {
  background: linear-gradient(
    90deg,
    #f0f0f0 0%,
    #f8f8f8 20%,
    #f0f0f0 40%,
    #f0f0f0 100%
  );
  background-size: 200% 100%;
  animation: shimmer 2s ease-in-out infinite;
  border-radius: var(--puyu-border-radius, 6px);
  position: relative;
  overflow: hidden;
  
  // 添加微妙的光泽效果
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.6) 50%,
      transparent 100%
    );
    transform: translateX(-100%);
    animation: shine 2s ease-in-out infinite;
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes shine {
  0% {
    transform: translateX(-100%);
  }
  50%, 100% {
    transform: translateX(100%);
  }
}

// 文章卡片骨架
.skeleton-post-card {
  .skeleton-image {
    width: 100%;
    height: 200px;
    margin-bottom: 1rem;
  }
  
  .skeleton-content {
    padding: 0 1rem 1rem;
  }
  
  .skeleton-title {
    height: 24px;
    margin-bottom: 0.75rem;
  }
  
  .skeleton-text {
    height: 16px;
    margin-bottom: 0.5rem;
    
    &.short {
      width: 60%;
    }
    
    &.tiny {
      width: 80px;
      height: 14px;
    }
  }
  
  .skeleton-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1rem;
  }
  
  .skeleton-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
  }
}

// 文章列表骨架
.skeleton-post-list {
  padding: 1.5rem;
  
  .skeleton-title {
    height: 20px;
    width: 70%;
    margin-bottom: 0.75rem;
  }
  
  .skeleton-text {
    height: 16px;
    margin-bottom: 0.5rem;
    
    &.tiny {
      width: 100px;
      height: 14px;
    }
  }
  
  .skeleton-meta {
    display: flex;
    gap: 1rem;
    margin-top: 0.75rem;
  }
}

// Hero Banner 骨架
.skeleton-hero {
  min-height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  
  .skeleton-hero-content {
    max-width: 600px;
    padding: 2rem;
  }
  
  .skeleton-title {
    height: 48px;
    margin-bottom: 1.5rem;
    
    &.large {
      height: 64px;
    }
  }
  
  .skeleton-text {
    height: 20px;
    margin-bottom: 1rem;
  }
  
  .skeleton-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 2rem;
  }
  
  .skeleton-button {
    width: 120px;
    height: 44px;
  }
}

// Carousel 骨架
.skeleton-carousel {
  position: relative;
  height: 500px;
  border-radius: calc(var(--puyu-border-radius, 6px) * 2);
  overflow: hidden;
  
  .skeleton-carousel-image {
    width: 100%;
    height: 100%;
  }
  
  .skeleton-carousel-content {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 3rem 2rem;
    background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
  }
  
  .skeleton-title {
    height: 32px;
    width: 60%;
    margin-bottom: 1rem;
  }
  
  .skeleton-text {
    height: 20px;
    width: 80%;
  }
}

// 通用骨架
.skeleton-generic {
  padding: 2rem;
  
  .skeleton-title {
    height: 24px;
    width: 40%;
    margin-bottom: 1rem;
  }
  
  .skeleton-text {
    height: 16px;
    margin-bottom: 0.75rem;
    
    &:last-child {
      width: 70%;
    }
  }
}
</style>
