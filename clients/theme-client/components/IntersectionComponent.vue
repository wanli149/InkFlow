<template>
  <div ref="containerRef" :class="containerClass">
    <slot v-if="isVisible" />
    <div v-else-if="showPlaceholder" :class="placeholderClass">
      <slot name="placeholder">
        <div class="lazy-placeholder">
          <div class="lazy-spinner"></div>
        </div>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface Props {
  rootMargin?: string;
  threshold?: number;
  showPlaceholder?: boolean;
  containerClass?: string;
  placeholderClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  rootMargin: '50px',
  threshold: 0.01,
  showPlaceholder: true,
  containerClass: '',
  placeholderClass: '',
});

const containerRef = ref<HTMLElement | null>(null);
const isVisible = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (!containerRef.value) return;

  // 创建 Intersection Observer
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVisible.value = true;
          // 一旦可见，停止观察
          if (observer && containerRef.value) {
            observer.unobserve(containerRef.value);
          }
        }
      });
    },
    {
      rootMargin: props.rootMargin,
      threshold: props.threshold,
    }
  );

  observer.observe(containerRef.value);
});

onUnmounted(() => {
  if (observer && containerRef.value) {
    observer.unobserve(containerRef.value);
  }
});
</script>

<style scoped>
.lazy-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  background-color: #f5f5f5;
}

.lazy-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e0e0e0;
  border-top-color: #3a5f5b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
