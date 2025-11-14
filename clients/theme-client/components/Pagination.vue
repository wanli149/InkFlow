<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="分页导航">
    <button
      class="pagination-button prev"
      :disabled="currentPage === 1"
      @click="goToPage(currentPage - 1)"
      aria-label="上一页"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      </svg>
      <span class="button-text">上一页</span>
    </button>

    <div class="pagination-pages">
      <button
        v-for="page in visiblePages"
        :key="page"
        class="pagination-page"
        :class="{ active: page === currentPage, ellipsis: page === '...' }"
        :disabled="page === '...'"
        @click="page !== '...' && goToPage(page as number)"
      >
        {{ page }}
      </button>
    </div>

    <button
      class="pagination-button next"
      :disabled="currentPage === totalPages"
      @click="goToPage(currentPage + 1)"
      aria-label="下一页"
    >
      <span class="button-text">下一页</span>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      </svg>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  currentPage: number;
  totalPages: number;
  maxVisiblePages?: number;
}

interface Emits {
  (e: 'update:currentPage', page: number): void;
  (e: 'change', page: number): void;
}

const props = withDefaults(defineProps<Props>(), {
  maxVisiblePages: 7,
});

const emit = defineEmits<Emits>();

// 计算可见的页码
const visiblePages = computed(() => {
  const pages: (number | string)[] = [];
  const { currentPage, totalPages, maxVisiblePages } = props;

  if (totalPages <= maxVisiblePages) {
    // 如果总页数小于最大可见页数，显示所有页码
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // 总是显示第一页
    pages.push(1);

    // 计算中间页码范围
    const leftSiblingIndex = Math.max(currentPage - 1, 2);
    const rightSiblingIndex = Math.min(currentPage + 1, totalPages - 1);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      // 左侧不需要省略号
      const leftRange = 3;
      for (let i = 2; i <= leftRange + 2; i++) {
        pages.push(i);
      }
      pages.push('...');
    } else if (shouldShowLeftDots && !shouldShowRightDots) {
      // 右侧不需要省略号
      pages.push('...');
      const rightRange = 3;
      for (let i = totalPages - rightRange - 1; i < totalPages; i++) {
        pages.push(i);
      }
    } else if (shouldShowLeftDots && shouldShowRightDots) {
      // 两侧都需要省略号
      pages.push('...');
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        pages.push(i);
      }
      pages.push('...');
    }

    // 总是显示最后一页
    pages.push(totalPages);
  }

  return pages;
});

// 跳转到指定页
const goToPage = (page: number) => {
  if (page < 1 || page > props.totalPages || page === props.currentPage) {
    return;
  }

  emit('update:currentPage', page);
  emit('change', page);

  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
</script>

<style scoped lang="scss">
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem 0;
  flex-wrap: wrap;
}

.pagination-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: white;
  color: var(--accent-color, #3A5F5B);
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  svg {
    width: 1rem;
    height: 1rem;
  }

  &:hover:not(:disabled) {
    background: var(--accent-color, #3A5F5B);
    color: white;
    border-color: var(--accent-color, #3A5F5B);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    padding: 0.5rem 0.75rem;

    .button-text {
      display: none;
    }
  }
}

.pagination-pages {
  display: flex;
  gap: 0.25rem;
}

.pagination-page {
  min-width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  color: #6b7280;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled):not(.active):not(.ellipsis) {
    background: #f9fafb;
    border-color: var(--accent-color, #3A5F5B);
    color: var(--accent-color, #3A5F5B);
  }

  &.active {
    background: var(--accent-color, #3A5F5B);
    color: white;
    border-color: var(--accent-color, #3A5F5B);
    cursor: default;
  }

  &.ellipsis {
    border: none;
    background: transparent;
    cursor: default;
    color: #9ca3af;
  }

  &:disabled {
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    min-width: 2.25rem;
    height: 2.25rem;
    font-size: 0.8125rem;
  }
}
</style>
