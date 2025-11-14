<template>
  <div class="widget widget-series-list">
    <h3 class="widget-title">{{ settings.title || '文章系列' }}</h3>
    
    <div v-if="loading" class="widget-loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="widget-error">
      <p>加载失败</p>
    </div>
    
    <ul v-else-if="seriesList.length > 0" class="series-list">
      <li v-for="series in seriesList" :key="series.id" class="series-item">
        <NuxtLink :to="`/series/${series.slug}`" class="series-link">
          <div class="series-icon">📚</div>
          <div class="series-info">
            <span class="series-name">{{ series.title }}</span>
            <span class="series-count">{{ series.postCount }} 篇</span>
          </div>
        </NuxtLink>
      </li>
    </ul>
    
    <div v-else class="widget-empty">
      <p>暂无系列</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  settings: {
    title?: string;
    limit?: number;
  };
}

const props = defineProps<Props>();

const GET_SERIES_LIST = gql`
  query GetSeriesList {
    postSeriesList {
      id
      title
      slug
      postCount
    }
  }
`;

const { result, loading, error } = useQuery(GET_SERIES_LIST);

const seriesList = computed(() => {
  const allSeries = result.value?.postSeriesList || [];
  const limit = props.settings.limit || allSeries.length;
  return allSeries.slice(0, limit);
});
</script>

<style scoped lang="scss">
.widget-series-list {
  // Widget 基础样式继承
}

.widget-loading,
.widget-error,
.widget-empty {
  text-align: center;
  padding: 1rem;
  color: #999;
  font-size: 0.875rem;
}

.series-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.series-item {
  margin-bottom: 0.75rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.series-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  text-decoration: none;
  color: inherit;
  border-radius: var(--puyu-border-radius);
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    background-color: var(--puyu-primary-background);
    transform: translateX(4px);
    
    .series-name {
      color: var(--puyu-accent-color);
    }
  }
}

.series-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.series-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.series-name {
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.4;
  transition: color var(--puyu-transition-speed) ease;
}

.series-count {
  font-size: 0.75rem;
  color: #999;
}
</style>
