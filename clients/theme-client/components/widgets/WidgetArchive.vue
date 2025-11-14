<template>
  <div class="widget widget-archive">
    <h3 class="widget-title">{{ settings.title || '文章归档' }}</h3>

    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>

    <div v-else class="archive-container">
      <!-- 视图切换 -->
      <div v-if="settings.allowViewSwitch" class="view-switch">
        <button
          @click="currentView = 'list'"
          :class="{ active: currentView === 'list' }"
          class="view-button"
        >
          列表
        </button>
        <button
          @click="currentView = 'calendar'"
          :class="{ active: currentView === 'calendar' }"
          class="view-button"
        >
          日历
        </button>
      </div>

      <!-- 列表视图 -->
      <ul v-if="currentView === 'list'" class="archive-list">
        <li v-for="year in archiveData" :key="year.year" class="archive-year">
          <button @click="toggleYear(year.year)" class="year-header">
            <svg
              class="toggle-icon"
              :class="{ expanded: expandedYears.has(year.year) }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
            <span class="year-text">{{ year.year }}年</span>
            <span class="year-count">{{ year.totalCount }}篇</span>
          </button>

          <ul v-show="expandedYears.has(year.year)" class="month-list">
            <li v-for="month in year.months" :key="month.month" class="month-item">
              <NuxtLink :to="`/archive/${year.year}/${month.month}`" class="month-link">
                <span class="month-text">{{ month.month }}月</span>
                <span class="month-count">{{ month.count }}篇</span>
              </NuxtLink>
            </li>
          </ul>
        </li>
      </ul>

      <!-- 日历视图 -->
      <div v-else class="calendar-view">
        <p class="calendar-placeholder">日历视图开发中...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    allowViewSwitch?: boolean;
    defaultView?: 'list' | 'calendar';
  };
}

const props = defineProps<Props>();

const GET_ARCHIVE = gql`
  query GetArchive {
    posts(limit: 1000) {
      id
      publishedAt
    }
  }
`;

const { result, loading, error } = useQuery(GET_ARCHIVE);

const currentView = ref<'list' | 'calendar'>(props.settings.defaultView || 'list');
const expandedYears = ref(new Set<number>());

const toggleYear = (year: number) => {
  if (expandedYears.value.has(year)) {
    expandedYears.value.delete(year);
  } else {
    expandedYears.value.add(year);
  }
};

const archiveData = computed(() => {
  const posts = result.value?.posts || [];
  const archive: Map<number, Map<number, number>> = new Map();

  posts.forEach((post: any) => {
    if (!post.publishedAt) return;

    const date = new Date(post.publishedAt);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    if (!archive.has(year)) {
      archive.set(year, new Map());
    }

    const yearData = archive.get(year)!;
    yearData.set(month, (yearData.get(month) || 0) + 1);
  });

  // 转换为数组并排序
  return Array.from(archive.entries())
    .map(([year, months]) => ({
      year,
      totalCount: Array.from(months.values()).reduce((sum, count) => sum + count, 0),
      months: Array.from(months.entries())
        .map(([month, count]) => ({ month, count }))
        .sort((a, b) => b.month - a.month),
    }))
    .sort((a, b) => b.year - a.year);
});

// 默认展开最近一年
onMounted(() => {
  if (archiveData.value.length > 0) {
    expandedYears.value.add(archiveData.value[0].year);
  }
});
</script>

<style scoped lang="scss">
.widget-archive {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.archive-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.view-switch {
  display: flex;
  gap: 0.5rem;
  padding: 0.25rem;
  background: #f5f5f5;
  border-radius: 6px;

  .view-button {
    flex: 1;
    padding: 0.375rem 0.75rem;
    background: transparent;
    border: none;
    border-radius: 4px;
    font-size: 0.875rem;
    color: #666;
    cursor: pointer;
    transition: all var(--puyu-transition-speed) ease;

    &.active {
      background: white;
      color: var(--puyu-accent-color);
      font-weight: 500;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    &:hover:not(.active) {
      color: var(--puyu-accent-color);
    }
  }
}

.archive-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.archive-year {
  margin-bottom: 0.5rem;

  &:last-child {
    margin-bottom: 0;
  }
}

.year-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  background: #f8f8f8;
  border: none;
  border-radius: 6px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--puyu-heading-text);
  cursor: pointer;
  transition: all var(--puyu-transition-speed) ease;

  &:hover {
    background: #f0f0f0;
    color: var(--puyu-accent-color);
  }

  .toggle-icon {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    transition: transform var(--puyu-transition-speed) ease;

    &.expanded {
      transform: rotate(90deg);
    }
  }

  .year-text {
    flex: 1;
    text-align: left;
  }

  .year-count {
    font-size: 0.75rem;
    color: #999;
    background: white;
    padding: 0.125rem 0.5rem;
    border-radius: 999px;
  }
}

.month-list {
  list-style: none;
  padding: 0.5rem 0 0 2rem;
  margin: 0;
}

.month-item {
  margin-bottom: 0.25rem;

  &:last-child {
    margin-bottom: 0;
  }
}

.month-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.375rem 0.75rem;
  text-decoration: none;
  color: inherit;
  border-radius: 4px;
  font-size: 0.875rem;
  transition: all var(--puyu-transition-speed) ease;

  &:hover {
    background: #f5f5f5;
    color: var(--puyu-accent-color);
  }

  .month-text {
    flex: 1;
  }

  .month-count {
    font-size: 0.75rem;
    color: #999;
  }
}

.calendar-view {
  padding: 2rem 1rem;
  text-align: center;

  .calendar-placeholder {
    color: #999;
    font-size: 0.875rem;
  }
}
</style>
