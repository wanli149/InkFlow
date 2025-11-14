<template>
  <div class="optimized-image-wrapper" :class="{ loaded: isLoaded, error: hasError }">
    <!-- 模糊占位图 -->
    <div v-if="!isLoaded && !hasError" class="image-placeholder">
      <div class="placeholder-shimmer"></div>
    </div>
    
    <img
      :src="optimizedSrc"
      :srcset="srcset"
      :sizes="sizes"
      :alt="alt"
      :loading="loading"
      :decoding="decoding"
      :class="imageClass"
      @load="onLoad"
      @error="onError"
    />
    
    <!-- 错误状态 -->
    <div v-if="hasError" class="image-error">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <span>图片加载失败</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  sizes?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'auto' | 'sync';
  class?: string;
  responsive?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  quality: 80,
  loading: 'lazy',
  decoding: 'async',
  responsive: true,
  sizes: '100vw',
});

const emit = defineEmits<{
  load: [];
  error: [];
}>();

const config = useRuntimeConfig();
const cdnDomain = config.public.cdnDomain;

const isLoaded = ref(false);
const hasError = ref(false);

// 生成优化后的图片 URL
const optimizedSrc = computed(() => {
  return getOptimizedImageUrl(props.src, {
    width: props.width || undefined,
    quality: props.quality,
  });
});

// 生成响应式 srcset
const srcset = computed(() => {
  if (!props.responsive || !props.width) {
    return undefined;
  }

  const widths = [
    Math.round(props.width * 0.5),
    Math.round(props.width * 0.75),
    props.width,
    Math.round(props.width * 1.5),
    Math.round(props.width * 2),
  ];

  return widths
    .map(w => {
      const url = getOptimizedImageUrl(props.src, {
        width: w,
        quality: props.quality,
      });
      return `${url} ${w}w`;
    })
    .join(', ');
});

const imageClass = computed(() => props.class || '');

function getOptimizedImageUrl(url: string, options: { width?: number; quality?: number }): string {
  // 如果已经是完整 URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // 如果配置了 CDN，使用 CDN 域名
  const baseUrl = cdnDomain ? `https://${cdnDomain}` : '';
  const fullUrl = `${baseUrl}${url}`;

  // 添加优化参数（根据实际 CDN 服务商调整）
  const params = new URLSearchParams();
  if (options.width) {
    params.set('w', options.width.toString());
  }
  if (options.quality) {
    params.set('q', options.quality.toString());
  }

  const queryString = params.toString();
  return queryString ? `${fullUrl}?${queryString}` : fullUrl;
}

function onLoad() {
  isLoaded.value = true;
  emit('load');
}

function onError() {
  hasError.value = true;
  emit('error');
}
</script>

<style scoped lang="scss">
.optimized-image-wrapper {
  position: relative;
  overflow: hidden;
  background-color: #f5f5f5;
  border-radius: var(--puyu-border-radius, 6px);
  
  img {
    max-width: 100%;
    height: auto;
    display: block;
    opacity: 0;
    transition: opacity 0.4s ease;
  }
  
  &.loaded img {
    opacity: 1;
  }
  
  &.error img {
    display: none;
  }
}

.image-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    90deg,
    #f0f0f0 0%,
    #f8f8f8 20%,
    #f0f0f0 40%,
    #f0f0f0 100%
  );
  background-size: 200% 100%;
  animation: shimmer 2s ease-in-out infinite;
}

.placeholder-shimmer {
  width: 100%;
  height: 100%;
}

.image-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #999;
  background-color: #f5f5f5;
  
  svg {
    width: 3rem;
    height: 3rem;
    opacity: 0.5;
  }
  
  span {
    font-size: 0.875rem;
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
</style>
