<template>
  <ClientOnly>
    <div v-if="headings.length > 0" class="table-of-contents" :class="{ 'mobile-open': isMobileOpen }">
      <!-- 移动端浮动按钮 -->
      <button @click="toggleMobileToc" class="mobile-toc-button" aria-label="目录">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" />
        </svg>
      </button>
      
      <div class="toc-container">
        <div class="toc-header">
          <h3>目录</h3>
          <button @click="toggleToc" class="toggle-button">
            {{ isOpen ? '收起' : '展开' }}
          </button>
        </div>
        
        <nav v-show="isOpen" class="toc-nav">
          <ul class="toc-list">
            <li
              v-for="heading in headings"
              :key="heading.id"
              :class="['toc-item', `level-${heading.level}`, { active: activeId === heading.id }]"
            >
              <a :href="`#${heading.id}`" @click.prevent="scrollToHeading(heading.id)">
                {{ heading.text }}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    
    <!-- 移动端遮罩 -->
    <Transition name="fade">
      <div v-if="isMobileOpen" class="toc-overlay" @click="closeMobileToc"></div>
    </Transition>
  </ClientOnly>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface Props {
  content: string;
}

const props = defineProps<Props>();

interface Heading {
  id: string;
  text: string;
  level: number;
}

const isOpen = ref(true);
const isMobileOpen = ref(false);
const activeId = ref<string>('');
const headings = ref<Heading[]>([]);

const toggleToc = () => {
  isOpen.value = !isOpen.value;
};

const toggleMobileToc = () => {
  isMobileOpen.value = !isMobileOpen.value;
};

const closeMobileToc = () => {
  isMobileOpen.value = false;
};

const extractHeadings = () => {
  if (!import.meta.client) return;
  
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = props.content;
  
  const headingElements = tempDiv.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headings.value = Array.from(headingElements).map((el, index) => {
    const level = parseInt(el.tagName.substring(1));
    const text = el.textContent || '';
    const id = `heading-${index}`;
    
    // 在实际 DOM 中添加 ID
    setTimeout(() => {
      const actualHeading = document.querySelector(`.content-body ${el.tagName}:nth-of-type(${index + 1})`);
      if (actualHeading) {
        actualHeading.id = id;
      }
    }, 100);
    
    return { id, text, level };
  });
};

const scrollToHeading = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    const offset = 80; // 考虑固定头部的高度
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.scrollY - offset;
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });
    
    // 移动端点击后关闭目录
    if (window.innerWidth <= 1400) {
      closeMobileToc();
    }
  }
};

const updateActiveHeading = () => {
  if (!import.meta.client) return;
  
  const scrollPosition = window.scrollY + 100;
  
  for (let i = headings.value.length - 1; i >= 0; i--) {
    const heading = headings.value[i];
    if (!heading) continue;
    
    const element = document.getElementById(heading.id);
    
    if (element && element.offsetTop <= scrollPosition) {
      activeId.value = heading.id;
      return;
    }
  }
  
  activeId.value = '';
};

onMounted(() => {
  extractHeadings();
  window.addEventListener('scroll', updateActiveHeading);
  updateActiveHeading();
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveHeading);
});
</script>

<style scoped lang="scss">
.table-of-contents {
  @media (min-width: 1401px) {
    position: fixed;
    right: 2rem;
    top: 120px;
    width: 250px;
    z-index: 50;
  }
}

.toc-container {
  background-color: var(--puyu-secondary-background);
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  @media (min-width: 1401px) {
    max-height: calc(100vh - 200px);
    overflow-y: auto;
  }
  
  @media (max-width: 1400px) {
    position: fixed;
    right: -100%;
    top: 0;
    bottom: 0;
    width: 300px;
    max-width: 85vw;
    z-index: 1001;
    transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow-y: auto;
    box-shadow: -4px 0 12px rgba(0, 0, 0, 0.15);
    
    .mobile-open & {
      right: 0;
    }
  }
}

// 移动端浮动按钮
.mobile-toc-button {
  display: none;
  
  @media (max-width: 1400px) {
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    right: 1.5rem;
    bottom: 5rem;
    width: 3rem;
    height: 3rem;
    background: var(--puyu-accent-color);
    color: white;
    border: none;
    border-radius: 50%;
    box-shadow: 0 4px 12px rgba(58, 95, 91, 0.4);
    cursor: pointer;
    z-index: 100;
    transition: all 0.3s ease;
    
    svg {
      width: 1.5rem;
      height: 1.5rem;
    }
    
    &:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 16px rgba(58, 95, 91, 0.5);
    }
    
    &:active {
      transform: scale(0.95);
    }
  }
}

// 移动端遮罩
.toc-overlay {
  @media (max-width: 1400px) {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.toc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--puyu-border-color);
  
  h3 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0;
    color: var(--puyu-heading-text);
  }
}

.toggle-button {
  background: none;
  border: none;
  color: var(--puyu-accent-color);
  font-size: 0.875rem;
  cursor: pointer;
  padding: 0;
  
  &:hover {
    opacity: 0.8;
  }
}

.toc-nav {
  font-size: 0.875rem;
}

.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc-item {
  margin-bottom: 0.5rem;
  
  a {
    display: block;
    color: #666;
    text-decoration: none;
    line-height: 1.5;
    transition: color var(--puyu-transition-speed) ease;
    
    &:hover {
      color: var(--puyu-accent-color);
    }
  }
  
  &.active a {
    color: var(--puyu-accent-color);
    font-weight: 500;
  }
  
  &.level-1 {
    padding-left: 0;
  }
  
  &.level-2 {
    padding-left: 1rem;
  }
  
  &.level-3 {
    padding-left: 2rem;
  }
  
  &.level-4 {
    padding-left: 3rem;
  }
  
  &.level-5,
  &.level-6 {
    padding-left: 4rem;
  }
}

// 滚动条样式
.table-of-contents::-webkit-scrollbar {
  width: 6px;
}

.table-of-contents::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.table-of-contents::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
  
  &:hover {
    background: #999;
  }
}
</style>
