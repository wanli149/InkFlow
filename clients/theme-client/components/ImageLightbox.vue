<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div v-if="isOpen" class="lightbox-overlay" @click="close">
        <div class="lightbox-container">
          <button class="lightbox-close" @click="close" aria-label="关闭">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div class="lightbox-content" @click.stop>
            <img 
              :src="currentImage" 
              :alt="currentAlt"
              class="lightbox-image"
              @load="onImageLoad"
            />
            
            <div v-if="loading" class="lightbox-loading">
              <div class="spinner"></div>
            </div>
          </div>
          
          <div v-if="currentAlt" class="lightbox-caption">
            {{ currentAlt }}
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const isOpen = ref(false);
const currentImage = ref('');
const currentAlt = ref('');
const loading = ref(true);

const open = (src: string, alt: string = '') => {
  currentImage.value = src;
  currentAlt.value = alt;
  loading.value = true;
  isOpen.value = true;
  
  // 禁止页面滚动
  document.body.style.overflow = 'hidden';
};

const close = () => {
  isOpen.value = false;
  
  // 恢复页面滚动
  document.body.style.overflow = '';
};

const onImageLoad = () => {
  loading.value = false;
};

// 键盘事件
onMounted(() => {
  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen.value) {
      close();
    }
  };
  
  window.addEventListener('keydown', handleKeydown);
  
  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
    document.body.style.overflow = '';
  });
});

// 暴露方法供外部调用
defineExpose({
  open,
  close,
});
</script>

<style scoped lang="scss">
.lightbox-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
}

.lightbox-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.lightbox-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
  
  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
  }
  
  @media (max-width: 768px) {
    top: 0.5rem;
    right: 0.5rem;
    width: 2.5rem;
    height: 2.5rem;
  }
}

.lightbox-content {
  position: relative;
  max-width: 90vw;
  max-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-image {
  max-width: 100%;
  max-height: 80vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  animation: zoomIn 0.3s ease;
}

.lightbox-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

.lightbox-caption {
  margin-top: 1.5rem;
  color: white;
  font-size: 0.9375rem;
  text-align: center;
  max-width: 600px;
  line-height: 1.6;
}

// 过渡动画
.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.3s ease;
  
  .lightbox-image {
    transition: transform 0.3s ease;
  }
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
  
  .lightbox-image {
    transform: scale(0.9);
  }
}

@keyframes zoomIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
