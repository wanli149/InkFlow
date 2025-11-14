<template>
  <div class="widget widget-categories">
    <h3 class="widget-title">{{ settings.title || '分类' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <ul v-else class="categories-list">
      <li v-for="category in topLevelCategories" :key="category.id" class="category-item">
        <div class="category-wrapper">
          <button
            v-if="category.children && category.children.length > 0"
            @click="toggleCategory(category.id)"
            class="category-toggle"
            :aria-label="expandedCategories.has(category.id) ? '收起' : '展开'"
          >
            <svg
              class="toggle-icon"
              :class="{ expanded: expandedCategories.has(category.id) }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <NuxtLink :to="`/category/${category.slug}`" class="category-link">
            <span v-if="settings.showIcon" class="category-icon">📁</span>
            <span class="category-name">{{ category.name }}</span>
            <span v-if="settings.showCount !== false" class="category-count">{{ category.postCount || 0 }}</span>
          </NuxtLink>
        </div>
        
        <!-- 子分类 -->
        <ul
          v-if="category.children && category.children.length > 0"
          v-show="expandedCategories.has(category.id)"
          class="subcategories-list"
        >
          <li v-for="child in category.children" :key="child.id" class="category-item subcategory-item">
            <NuxtLink :to="`/category/${child.slug}`" class="category-link">
              <span v-if="settings.showIcon" class="category-icon">📄</span>
              <span class="category-name">{{ child.name }}</span>
              <span v-if="settings.showCount !== false" class="category-count">{{ child.postCount || 0 }}</span>
            </NuxtLink>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    showIcon?: boolean;
    showCount?: boolean;
    showEmpty?: boolean;
    sortBy?: 'name' | 'count' | 'order';
  };
}

const props = defineProps<Props>();

const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
      slug
      description
      postCount
      parentId
      order
      children {
        id
        name
        slug
        postCount
        order
      }
    }
  }
`;

const { result, loading, error } = useQuery(GET_CATEGORIES);

const expandedCategories = ref(new Set<string>());

const toggleCategory = (categoryId: string) => {
  if (expandedCategories.value.has(categoryId)) {
    expandedCategories.value.delete(categoryId);
  } else {
    expandedCategories.value.add(categoryId);
  }
};

const categories = computed(() => {
  let cats = result.value?.categories || [];
  
  // 过滤空分类
  if (!props.settings.showEmpty) {
    cats = cats.filter((cat: any) => cat.postCount > 0);
  }
  
  // 排序
  const sortBy = props.settings.sortBy || 'order';
  cats = [...cats].sort((a: any, b: any) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name, 'zh-CN');
    } else if (sortBy === 'count') {
      return (b.postCount || 0) - (a.postCount || 0);
    } else {
      return (a.order || 0) - (b.order || 0);
    }
  });
  
  return cats;
});

const topLevelCategories = computed(() => {
  return categories.value.filter((cat: any) => !cat.parentId);
});
</script>

<style scoped lang="scss">
.widget-categories {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.categories-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-item {
  margin-bottom: 0.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.category-wrapper {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.category-toggle {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  transition: color var(--puyu-transition-speed) ease;
  
  &:hover {
    color: var(--puyu-accent-color);
  }
  
  .toggle-icon {
    width: 1rem;
    height: 1rem;
    transition: transform var(--puyu-transition-speed) ease;
    
    &.expanded {
      transform: rotate(90deg);
    }
  }
}

.category-link {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  text-decoration: none;
  color: inherit;
  border-radius: 4px;
  transition: all var(--puyu-transition-speed) ease;
  gap: 0.5rem;
  
  &:hover {
    background-color: #f5f5f5;
    color: var(--puyu-accent-color);
  }
}

.category-icon {
  font-size: 1rem;
  flex-shrink: 0;
}

.category-name {
  flex: 1;
  font-size: 0.9375rem;
}

.category-count {
  flex-shrink: 0;
  font-size: 0.875rem;
  color: #999;
  background-color: #f5f5f5;
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  min-width: 1.5rem;
  text-align: center;
}

.subcategories-list {
  list-style: none;
  padding: 0;
  margin: 0.5rem 0 0 1.75rem;
  border-left: 2px solid #f0f0f0;
  
  .subcategory-item {
    margin-bottom: 0.25rem;
    
    .category-link {
      padding: 0.375rem 0.75rem;
      font-size: 0.875rem;
      
      .category-icon {
        font-size: 0.875rem;
      }
      
      .category-name {
        font-size: 0.875rem;
      }
      
      .category-count {
        font-size: 0.75rem;
      }
    }
  }
}
</style>
