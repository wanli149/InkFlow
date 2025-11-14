/**
 * 渐进式加载 Composable
 * 用于优化内容加载体验，支持分批加载和优先级控制
 */

import { ref, onMounted, onUnmounted } from 'vue';

export interface ProgressiveLoadOptions {
  /** 初始加载数量 */
  initialCount?: number;
  /** 每批加载数量 */
  batchSize?: number;
  /** 加载延迟（毫秒） */
  delay?: number;
  /** 是否自动加载 */
  autoLoad?: boolean;
  /** 优先级（数字越小优先级越高） */
  priority?: number;
}

export function useProgressiveLoad<T = any>(
  items: T[],
  options: ProgressiveLoadOptions = {}
) {
  const {
    initialCount = 3,
    batchSize = 3,
    delay = 100,
    autoLoad = true,
    priority = 0,
  } = options;

  const visibleItems = ref([] as T[]);
  const isLoading = ref(false);
  const hasMore = ref(true);
  const currentIndex = ref(0);

  let loadTimer: NodeJS.Timeout | null = null;

  /**
   * 加载下一批内容
   */
  const loadMore = () => {
    if (isLoading.value || !hasMore.value) return;

    isLoading.value = true;

    const nextIndex = currentIndex.value + batchSize;
    const nextBatch = items.slice(currentIndex.value, nextIndex);

    if (nextBatch.length === 0) {
      hasMore.value = false;
      isLoading.value = false;
      return;
    }

    // 使用 requestIdleCallback 在浏览器空闲时加载
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        const newItems = [...visibleItems.value, ...nextBatch] as T[];
        visibleItems.value = newItems;
        currentIndex.value = nextIndex;
        hasMore.value = currentIndex.value < items.length;
        isLoading.value = false;
      });
    } else {
      // 降级方案：使用 setTimeout
      loadTimer = setTimeout(() => {
        const newItems = [...visibleItems.value, ...nextBatch] as T[];
        visibleItems.value = newItems;
        currentIndex.value = nextIndex;
        hasMore.value = currentIndex.value < items.length;
        isLoading.value = false;
      }, delay);
    }
  };

  /**
   * 初始化加载
   */
  const initialize = () => {
    const initial = items.slice(0, initialCount);
    visibleItems.value = initial;
    currentIndex.value = initialCount;
    hasMore.value = currentIndex.value < items.length;

    // 自动加载剩余内容
    if (autoLoad && hasMore.value) {
      loadTimer = setTimeout(() => {
        loadMore();
      }, delay);
    }
  };

  /**
   * 重置状态
   */
  const reset = () => {
    visibleItems.value = [];
    currentIndex.value = 0;
    hasMore.value = true;
    isLoading.value = false;
    if (loadTimer) {
      clearTimeout(loadTimer);
      loadTimer = null;
    }
  };

  onMounted(() => {
    initialize();
  });

  onUnmounted(() => {
    if (loadTimer) {
      clearTimeout(loadTimer);
    }
  });

  return {
    visibleItems,
    isLoading,
    hasMore,
    loadMore,
    reset,
  };
}

/**
 * 图片渐进式加载
 * 支持低质量占位图（LQIP）和渐进式 JPEG
 */
export function useProgressiveImage(src: string, placeholder?: string) {
  const currentSrc = ref(placeholder || '');
  const isLoaded = ref(false);
  const error = ref<Error | null>(null);

  const load = () => {
    const img = new Image();
    
    img.onload = () => {
      currentSrc.value = src;
      isLoaded.value = true;
    };
    
    img.onerror = (e) => {
      error.value = new Error('图片加载失败');
      console.error('Image load error:', e);
    };
    
    img.src = src;
  };

  onMounted(() => {
    load();
  });

  return {
    currentSrc,
    isLoaded,
    error,
  };
}
