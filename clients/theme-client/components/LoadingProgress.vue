<template>
  <Transition name="fade">
    <div v-if="isLoading" class="loading-progress">
      <div class="progress-bar" :style="{ width: `${progress}%` }"></div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const isLoading = ref(false);
const progress = ref(0);
let progressTimer: NodeJS.Timeout | null = null;

const start = () => {
  isLoading.value = true;
  progress.value = 0;
  
  // 模拟进度增长
  progressTimer = setInterval(() => {
    if (progress.value < 90) {
      progress.value += Math.random() * 10;
    }
  }, 200);
};

const finish = () => {
  progress.value = 100;
  
  setTimeout(() => {
    isLoading.value = false;
    progress.value = 0;
  }, 300);
  
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
};

const fail = () => {
  progress.value = 100;
  
  setTimeout(() => {
    isLoading.value = false;
    progress.value = 0;
  }, 500);
  
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
};

// 暴露方法供外部调用
defineExpose({
  start,
  finish,
  fail,
});

onMounted(() => {
  // 监听路由变化
  if (process.client) {
    const nuxtApp = useNuxtApp();
    
    nuxtApp.hook('page:start', () => {
      start();
    });
    
    nuxtApp.hook('page:finish', () => {
      finish();
    });
    
    // 使用 vue:error 代替 page:error
    nuxtApp.hook('vue:error', () => {
      fail();
    });
  }
});
</script>

<style scoped lang="scss">
.loading-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 9999;
  background-color: transparent;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--puyu-accent-color) 0%,
    #4ade80 50%,
    var(--puyu-accent-color) 100%
  );
  transition: width 0.2s ease;
  box-shadow: 0 0 10px var(--puyu-accent-color);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
