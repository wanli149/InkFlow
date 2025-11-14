<template>
  <div class="post-content">
    <!-- 检查访问权限 -->
    <div v-if="!canAccess" class="access-denied">
      <Paywall :access-level="accessLevel" />
    </div>
    
    <!-- 渲染内容 -->
    <div v-else class="content-body" v-html="sanitizedContent" ref="contentRef"></div>
    
    <!-- 图片灯箱 -->
    <ImageLightbox ref="lightboxRef" />
  </div>
</template>

<script setup lang="ts">
import DOMPurify from 'isomorphic-dompurify';

interface Props {
  content: string;
  accessLevel: string;
}

const props = defineProps<Props>();

const contentRef = ref<HTMLElement>();
const lightboxRef = ref<any>();

// 检查访问权限
const canAccess = computed(() => {
  // 公开内容始终可访问
  if (props.accessLevel === 'PUBLIC') {
    return true;
  }
  
  // 只在客户端检查权限
  if (process.server) {
    return true; // 服务端默认允许访问，客户端再检查
  }
  
  // 客户端检查权限
  try {
    const { canAccessContent } = useAuth();
    return canAccessContent(props.accessLevel);
  } catch (e) {
    // 如果useAuth失败，默认允许访问（避免空白）
    return true;
  }
});

const sanitizedContent = computed(() => {
  if (!props.content) {
    console.log('PostContent: content is empty');
    return '<p>内容为空</p>';
  }
  
  console.log('PostContent: raw content', props.content.substring(0, 200));
  
  // 使用 DOMPurify 清理 HTML
  const cleaned = DOMPurify.sanitize(props.content, {
    ALLOWED_TAGS: [
      'div', 'span', 'p', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'strong', 'em', 'u',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'hr', 'iframe',
    ],
    ALLOWED_ATTR: [
      'href', 'src', 'alt', 'class', 'id', 'style', 'target', 'rel',
      'width', 'height', 'title', 'frameborder', 'allowfullscreen',
    ],
  });
  
  console.log('PostContent: sanitized content', cleaned.substring(0, 200));
  
  return cleaned || '<p>内容被过滤</p>';
});

// 设置图片点击事件
onMounted(() => {
  if (!contentRef.value) return;
  
  const images = contentRef.value.querySelectorAll('img');
  images.forEach((img) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => {
      if (lightboxRef.value) {
        lightboxRef.value.open(img.src, img.alt);
      }
    });
  });
});
</script>

<style scoped lang="scss">
.post-content {
  // 内容样式继承自 puyu-article
}

.access-denied {
  padding: 3rem 2rem;
  text-align: center;
}

.content-body {
  :deep(p) {
    margin-bottom: 1.5rem;
    line-height: var(--puyu-base-line-height);
  }
  
  :deep(h1), :deep(h2), :deep(h3), :deep(h4), :deep(h5), :deep(h6) {
    margin-top: 2rem;
    margin-bottom: 1rem;
    font-weight: 600;
    line-height: 1.3;
    color: var(--puyu-heading-text);
  }
  
  :deep(h1) { font-size: 2rem; }
  :deep(h2) { font-size: 1.75rem; }
  :deep(h3) { font-size: 1.5rem; }
  :deep(h4) { font-size: 1.25rem; }
  :deep(h5) { font-size: 1.125rem; }
  :deep(h6) { font-size: 1rem; }
  
  :deep(a) {
    color: var(--puyu-accent-color);
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: var(--puyu-border-radius);
    margin: 1.5rem 0;
  }
  
  :deep(blockquote) {
    border-left: 4px solid var(--puyu-accent-color);
    padding-left: 1.5rem;
    margin: 1.5rem 0;
    font-style: italic;
    color: #666;
  }
  
  :deep(code) {
    background-color: rgba(58, 95, 91, 0.08);
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
    font-size: 0.875em;
    color: var(--puyu-accent-color);
  }
  
  :deep(pre) {
    position: relative;
    background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
    padding: 1.5rem;
    border-radius: calc(var(--puyu-border-radius) * 1.5);
    overflow-x: auto;
    margin: 1.5rem 0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    
    code {
      background: none;
      padding: 0;
      color: #e2e8f0;
      font-size: 0.9375rem;
      line-height: 1.7;
    }
    
    // 代码块顶部装饰
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2rem;
      background: rgba(0, 0, 0, 0.2);
      border-radius: calc(var(--puyu-border-radius) * 1.5) calc(var(--puyu-border-radius) * 1.5) 0 0;
    }
    
    // 模拟窗口按钮
    &::after {
      content: '';
      position: absolute;
      top: 0.75rem;
      left: 1rem;
      width: 0.75rem;
      height: 0.75rem;
      background: #ff5f56;
      border-radius: 50%;
      box-shadow: 
        1rem 0 0 #ffbd2e,
        2rem 0 0 #27c93f;
    }
  }
  
  :deep(ul), :deep(ol) {
    margin: 1.5rem 0;
    padding-left: 2rem;
    
    li {
      margin-bottom: 0.5rem;
    }
  }
  
  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 1.5rem 0;
    
    th, td {
      padding: 0.75rem;
      border: 1px solid var(--puyu-border-color);
      text-align: left;
    }
    
    th {
      background-color: #f5f5f5;
      font-weight: 600;
    }
  }
  
  :deep(hr) {
    border: none;
    border-top: 1px solid var(--puyu-border-color);
    margin: 2rem 0;
  }
  
  :deep(iframe) {
    max-width: 100%;
    margin: 1.5rem 0;
  }
}
</style>
