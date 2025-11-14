<template>
  <div class="puyu-theme" :class="[hoverEffectClass, headingStyleClass]">
    <ClientOnly>
      <ThemeHeader />
    </ClientOnly>
    
    <main class="puyu-main">
      <div class="puyu-container">
        <div class="puyu-layout" :class="{ 'with-sidebar': isSidebarEnabled }">
          <div class="puyu-content-area">
            <slot />
          </div>
          
          <aside v-if="isSidebarEnabled" class="puyu-sidebar">
            <ClientOnly>
              <ThemeSidebar />
              <template #fallback>
                <div class="animate-pulse">
                  <div class="bg-gray-200 rounded h-32 mb-4"></div>
                  <div class="bg-gray-200 rounded h-24 mb-4"></div>
                  <div class="bg-gray-200 rounded h-20"></div>
                </div>
              </template>
            </ClientOnly>
          </aside>
        </div>
      </div>
    </main>
    
    <ThemeFooter />
    
    <!-- 返回顶部按钮 -->
    <ClientOnly>
      <BackToTop />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useThemeConfig } from '~/composables/useThemeConfig';
import { useThemeStore } from '~/stores/theme';

const themeStore = useThemeStore();

// 使用 ref 避免SSR不匹配，正确指定类型
const hoverEffectClass = ref<string>('hover-effect-lift-shadow');
const headingStyleClass = ref<string>('heading-style-classic');
const isSidebarEnabled = ref<boolean>(true);

// 在客户端挂载后初始化主题配置
onMounted(() => {
  const { getHoverEffectClass, getHeadingStyleClass } = useThemeConfig();
  
  hoverEffectClass.value = getHoverEffectClass.value;
  headingStyleClass.value = getHeadingStyleClass.value;
  isSidebarEnabled.value = themeStore.isSidebarEnabled;
  
  // 监听主题配置变化
  watch(getHoverEffectClass, (newClass) => {
    hoverEffectClass.value = newClass;
  });
  
  watch(getHeadingStyleClass, (newClass) => {
    headingStyleClass.value = newClass;
  });
  
  watch(() => themeStore.isSidebarEnabled, (enabled) => {
    isSidebarEnabled.value = enabled;
  });
});
</script>

<style scoped lang="scss">
.puyu-theme {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.puyu-main {
  flex: 1;
  padding: 2rem 0;
}

.puyu-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}

.puyu-layout {
  display: grid;
  gap: 2rem;
  
  &.with-sidebar {
    grid-template-columns: 1fr 320px;
    
    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
      
      .puyu-sidebar {
        order: 2;
      }
    }
  }
}

.puyu-content-area {
  min-width: 0; // 防止内容溢出
}

.puyu-sidebar {
  @media (max-width: 1024px) {
    margin-top: 2rem;
  }
}

// Hover 效果样式
.hover-effect-lift-shadow {
  .puyu-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
  }
}

.hover-effect-scale {
  .puyu-card:hover {
    transform: scale(1.02);
  }
}

.hover-effect-none {
  .puyu-card:hover {
    transform: none;
  }
}

// 标题样式
.heading-style-classic {
  h1, h2, h3, h4, h5, h6 {
    font-weight: 600;
    letter-spacing: -0.02em;
  }
}

.heading-style-modern {
  h1, h2, h3, h4, h5, h6 {
    font-weight: 700;
    letter-spacing: -0.04em;
    text-transform: uppercase;
  }
}
</style>
