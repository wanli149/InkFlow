<template>
  <div class="search-page">
    <div class="search-header">
      <h1 class="page-title">搜索</h1>
      <SearchBar
        v-model="searchQuery"
        :autofocus="true"
        @search="handleSearch"
      />
    </div>

    <div v-if="loading" class="loading">
      <p>搜索中...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>搜索失败: {{ error.message }}</p>
    </div>

    <div v-else-if="hasSearched" class="search-results">
      <div class="results-header">
        <p class="results-count">
          找到 <strong>{{ totalResults }}</strong> 个结果
          <span v-if="searchQuery">关于 "{{ searchQuery }}"</span>
        </p>
      </div>

      <div v-if="results && results.length > 0" class="results-list">
        <article
          v-for="result in results"
          :key="result.id"
          class="result-item"
        >
          <NuxtLink :to="`/posts/${result.id}`" class="result-link">
            <h2 class="result-title" v-html="highlightText(result.title)"></h2>
            <p v-if="result.excerpt" class="result-excerpt" v-html="highlightText(result.excerpt)"></p>
            <div class="result-meta">
              <span v-if="result.author" class="result-author">
                {{ result.author.displayName }}
              </span>
              <span class="result-date">
                · {{ formatDate(result.publishedAt) }}
              </span>
              <span v-if="result.category" class="result-category">
                · {{ result.category.name }}
              </span>
            </div>
          </NuxtLink>
        </article>
      </div>

      <div v-else class="empty-state">
        <p>未找到相关结果</p>
        <p class="empty-hint">试试其他关键词</p>
      </div>
    </div>

    <div v-else class="search-prompt">
      <p>输入关键词开始搜索</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const router = useRouter();

// 从 URL 获取搜索关键词
const searchQuery = ref((route.query.q as string) || '');
const hasSearched = ref(!!searchQuery.value);

// GraphQL 搜索查询
const SEARCH_POSTS_QUERY = gql`
  query SearchPosts($query: String!) {
    searchPosts(query: $query) {
      id
      title
      slug
      excerpt
      publishedAt
      author {
        id
        displayName
      }
      category {
        id
        name
      }
    }
  }
`;

const { result, loading, error, refetch } = useQuery(
  SEARCH_POSTS_QUERY,
  { query: searchQuery.value },
  { enabled: !!searchQuery.value }
);

const results = computed(() => result.value?.searchPosts || []);
const totalResults = computed(() => results.value.length);

// 处理搜索
const handleSearch = async (query: string) => {
  searchQuery.value = query;
  hasSearched.value = true;
  
  // 更新 URL
  router.push({ query: { q: query } });
  
  // 执行搜索
  if (query) {
    await refetch({ query });
  }
};

// 高亮搜索关键词
const highlightText = (text: string) => {
  if (!searchQuery.value || !text) return text;
  
  const regex = new RegExp(`(${searchQuery.value})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// 设置页面元数据
useHead({
  title: computed(() => searchQuery.value ? `搜索: ${searchQuery.value}` : '搜索'),
  meta: [
    {
      name: 'description',
      content: '搜索文章内容',
    },
  ],
});

definePageMeta({
  title: '搜索',
});
</script>

<style scoped lang="scss">
.search-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.search-header {
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  text-align: center;
}

.loading,
.error,
.search-prompt {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error {
  color: #dc2626;
}

.results-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #eee;
}

.results-count {
  color: #666;
  font-size: 0.875rem;

  strong {
    color: var(--accent-color, #3A5F5B);
    font-size: 1.125rem;
  }
}

.results-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.result-item {
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

.result-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.result-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  line-height: 1.4;

  :deep(mark) {
    background: #fef08a;
    padding: 0 0.25rem;
    border-radius: 2px;
  }
}

.result-excerpt {
  color: #666;
  font-size: 0.875rem;
  line-height: 1.6;
  margin-bottom: 0.75rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  :deep(mark) {
    background: #fef08a;
    padding: 0 0.25rem;
    border-radius: 2px;
  }
}

.result-meta {
  font-size: 0.75rem;
  color: #999;
}

.result-category {
  color: var(--accent-color, #3A5F5B);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #999;
}

.empty-hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
}
</style>
