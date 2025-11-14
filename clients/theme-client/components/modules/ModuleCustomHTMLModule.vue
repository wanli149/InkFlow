<template>
  <div class="module-custom-html">
    <div v-if="settings.title" class="module-header">
      <h2 class="module-title">{{ settings.title }}</h2>
    </div>
    
    <div class="custom-html-content" v-html="sanitizedHTML"></div>
  </div>
</template>

<script setup lang="ts">
import DOMPurify from 'isomorphic-dompurify';

interface Props {
  settings: {
    title?: string;
    html: string;
  };
}

const props = defineProps<Props>();

const sanitizedHTML = computed(() => {
  if (!props.settings.html) return '';
  
  // 使用 DOMPurify 清理 HTML，防止 XSS 攻击
  return DOMPurify.sanitize(props.settings.html, {
    ALLOWED_TAGS: [
      'div', 'span', 'p', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'strong', 'em',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'hr',
    ],
    ALLOWED_ATTR: [
      'href', 'src', 'alt', 'class', 'id', 'style', 'target', 'rel',
      'width', 'height', 'title',
    ],
  });
});
</script>

<style scoped lang="scss">
.module-custom-html {
  margin-bottom: 3rem;
}

.module-header {
  margin-bottom: 1.5rem;
  
  .module-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--puyu-heading-text);
    margin: 0;
  }
}

.custom-html-content {
  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: var(--puyu-border-radius);
  }
  
  :deep(a) {
    color: var(--puyu-accent-color);
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  :deep(blockquote) {
    border-left: 4px solid var(--puyu-accent-color);
    padding-left: 1rem;
    margin: 1rem 0;
    font-style: italic;
    color: #666;
  }
  
  :deep(code) {
    background-color: #f5f5f5;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', monospace;
    font-size: 0.875rem;
  }
  
  :deep(pre) {
    background-color: #f5f5f5;
    padding: 1rem;
    border-radius: var(--puyu-border-radius);
    overflow-x: auto;
    
    code {
      background: none;
      padding: 0;
    }
  }
}
</style>
