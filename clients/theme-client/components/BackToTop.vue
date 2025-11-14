<template>
  <Transition name="back-to-top">
    <button
      v-if="isVisible"
      @click="scrollToTop"
      class="back-to-top-button"
      aria-label="返回顶部"
      title="返回顶部"
    >
      <svg 
        class="icon" 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke-width="2" 
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
      </svg>
      <span class="text">TOP</span>
    </button>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);
const scrollThreshold = 300; // 滚动超过 300px 时显示按钮

// 检查滚动位置
const checkScroll = () => {
  isVisible.value = window.scrollY > scrollThreshold;
};

// 平滑滚动到顶部
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};

onMounted(() => {
  window.addEventListener('scroll', checkScroll, { passive: true });
  checkScroll(); // 初始检查
});

onUnmounted(() => {
  window.removeEventListener('scroll', checkScroll);
});
</script>

<style scoped lang="scss">
.back-to-top-button {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 3.5rem;
  height: 3.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  background: linear-gradient(135deg, var(--puyu-accent-color) 0%, #2d4a47 100%);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 
    0 4px 12px rgba(58, 95, 91, 0.3),
    0 2px 4px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  transition: all var(--puyu-transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 999;
  backdrop-filter: blur(10px);
  
  // 添加微妙的光泽效果
  &::before {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    right: 2px;
    height: 40%;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3), transparent);
    border-radius: 50%;
    pointer-events: none;
  }
  
  // 添加脉冲动画
  &::after {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    border-radius: 50%;
    border: 2px solid var(--puyu-accent-color);
    opacity: 0;
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  
  .icon {
    width: 1.25rem;
    height: 1.25rem;
    transition: transform var(--puyu-transition-speed) ease;
  }
  
  .text {
    font-size: 0.625rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    font-family: var(--puyu-font-stack);
  }
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 
      0 8px 20px rgba(58, 95, 91, 0.4),
      0 4px 8px rgba(0, 0, 0, 0.15),
      inset 0 1px 0 rgba(255, 255, 255, 0.3);
    
    .icon {
      transform: translateY(-2px);
    }
  }
  
  &:active {
    transform: translateY(-2px);
    box-shadow: 
      0 4px 12px rgba(58, 95, 91, 0.3),
      0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  // 响应式设计
  @media (max-width: 768px) {
    bottom: 1.5rem;
    right: 1.5rem;
    width: 3rem;
    height: 3rem;
    
    .icon {
      width: 1.125rem;
      height: 1.125rem;
    }
    
    .text {
      font-size: 0.5625rem;
    }
  }
}

// 脉冲动画
@keyframes pulse {
  0%, 100% {
    opacity: 0;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(1.1);
  }
}

// 进入/离开动画
.back-to-top-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.back-to-top-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 1, 1);
}

.back-to-top-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

.back-to-top-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.9);
}

.back-to-top-enter-to,
.back-to-top-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>
