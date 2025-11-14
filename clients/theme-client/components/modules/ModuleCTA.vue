<template>
  <ErrorBoundary
    title="CTA 模块加载失败"
    message="无法加载行动号召内容"
    :show-retry="false"
  >
    <div 
      class="module-cta" 
      :class="[`layout-${settings.layout || 'banner'}`, `align-${settings.alignment || 'center'}`]"
      :style="ctaStyle"
    >
    <div class="cta-content">
      <!-- 图标 -->
      <div v-if="settings.showIcon && settings.icon" class="cta-icon">
        <span class="icon">{{ settings.icon }}</span>
      </div>
      
      <!-- 文本内容 -->
      <div class="cta-text">
        <h2 v-if="settings.title" class="cta-title">{{ settings.title }}</h2>
        <p v-if="settings.description" class="cta-description">{{ settings.description }}</p>
      </div>
      
      <!-- 按钮 -->
      <div class="cta-buttons">
        <NuxtLink
          v-if="settings.primaryButton"
          :to="settings.primaryButton.link"
          class="cta-button primary"
          :class="`style-${settings.primaryButton.style || 'solid'}`"
        >
          {{ settings.primaryButton.text }}
        </NuxtLink>
        
        <NuxtLink
          v-if="settings.secondaryButton"
          :to="settings.secondaryButton.link"
          class="cta-button secondary"
        >
          {{ settings.secondaryButton.text }}
        </NuxtLink>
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
    description?: string;
    layout?: 'banner' | 'card' | 'minimal';
    backgroundColor?: string;
    backgroundImage?: string;
    primaryButton?: {
      text: string;
      link: string;
      style?: 'solid' | 'outline' | 'ghost';
    };
    secondaryButton?: {
      text: string;
      link: string;
    };
    alignment?: 'left' | 'center' | 'right';
    showIcon?: boolean;
    icon?: string;
  };
}

const props = defineProps<Props>();

const ctaStyle = computed(() => {
  const styles: Record<string, string> = {};
  
  if (props.settings.backgroundColor) {
    styles.backgroundColor = props.settings.backgroundColor;
  }
  
  if (props.settings.backgroundImage) {
    styles.backgroundImage = `url(${props.settings.backgroundImage})`;
  }
  
  return styles;
});
</script>


<style scoped lang="scss">
.module-cta {
  margin-bottom: 3rem;
  background-size: cover;
  background-position: center;
  position: relative;
  
  // Banner 布局
  &.layout-banner {
    padding: 4rem 2rem;
    background: linear-gradient(135deg, var(--puyu-accent-color) 0%, #2a4a47 100%);
    
    .cta-content {
      max-width: 800px;
      margin: 0 auto;
    }
    
    .cta-title,
    .cta-description {
      color: white;
    }
  }
  
  // Card 布局
  &.layout-card {
    padding: 3rem 2rem;
    background-color: var(--puyu-secondary-background);
    border-radius: calc(var(--puyu-border-radius) * 2);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    
    .cta-content {
      max-width: 600px;
      margin: 0 auto;
    }
  }
  
  // Minimal 布局
  &.layout-minimal {
    padding: 2rem;
    border: 2px solid var(--puyu-border-color);
    border-radius: var(--puyu-border-radius);
    
    .cta-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      
      @media (max-width: 768px) {
        flex-direction: column;
        text-align: center;
      }
    }
    
    .cta-text {
      flex: 1;
    }
    
    .cta-buttons {
      flex-shrink: 0;
    }
  }
  
  // 对齐方式
  &.align-left {
    text-align: left;
  }
  
  &.align-center {
    text-align: center;
    
    .cta-buttons {
      justify-content: center;
    }
  }
  
  &.align-right {
    text-align: right;
    
    .cta-buttons {
      justify-content: flex-end;
    }
  }
}

.cta-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cta-icon {
  .icon {
    font-size: 3rem;
    display: inline-block;
  }
}

.cta-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--puyu-heading-text);
  margin: 0;
  line-height: 1.3;
  
  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
}

.cta-description {
  font-size: 1.125rem;
  color: #666;
  margin: 0;
  line-height: 1.6;
  
  .layout-banner & {
    color: rgba(255, 255, 255, 0.9);
  }
}

.cta-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.cta-button {
  padding: 0.875rem 2rem;
  border-radius: var(--puyu-border-radius);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  transition: all var(--puyu-transition-speed) ease;
  display: inline-block;
  
  &.primary {
    &.style-solid {
      background-color: var(--puyu-accent-color);
      color: white;
      border: 2px solid var(--puyu-accent-color);
      
      .layout-banner & {
        background-color: white;
        color: var(--puyu-accent-color);
        border-color: white;
      }
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
    
    &.style-outline {
      background-color: transparent;
      color: var(--puyu-accent-color);
      border: 2px solid var(--puyu-accent-color);
      
      .layout-banner & {
        color: white;
        border-color: white;
      }
      
      &:hover {
        background-color: var(--puyu-accent-color);
        color: white;
        
        .layout-banner & {
          background-color: white;
          color: var(--puyu-accent-color);
        }
      }
    }
    
    &.style-ghost {
      background-color: transparent;
      color: var(--puyu-accent-color);
      border: none;
      
      .layout-banner & {
        color: white;
      }
      
      &:hover {
        background-color: rgba(0, 0, 0, 0.05);
        
        .layout-banner & {
          background-color: rgba(255, 255, 255, 0.1);
        }
      }
    }
  }
  
  &.secondary {
    background-color: transparent;
    color: var(--puyu-accent-color);
    border: 2px solid var(--puyu-border-color);
    
    .layout-banner & {
      color: white;
      border-color: rgba(255, 255, 255, 0.5);
    }
    
    &:hover {
      border-color: var(--puyu-accent-color);
      
      .layout-banner & {
        border-color: white;
        background-color: rgba(255, 255, 255, 0.1);
      }
    }
  }
}
</style>
