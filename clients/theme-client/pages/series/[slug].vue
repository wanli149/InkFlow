<template>
  <div class="series-detail-page">
    <div v-if="loading" class="loading-state">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error-state">
      <p>加载失败: {{ error.message }}</p>
    </div>
    
    <div v-else-if="!series" class="error-state">
      <p>系列不存在</p>
    </div>
    
    <div v-else class="series-content">
      <!-- 系列头部 -->
      <header class="series-header">
        <div class="series-icon">📚</div>
        <div class="series-info">
          <h1 class="series-title">{{ series.title }}</h1>
          <p v-if="series.description" class="series-description">{{ series.description }}</p>
          <div class="series-meta">
            <span class="post-count">共 {{ series.postCount }} 篇文章</span>
          </div>
        </div>
      </header>

      <!-- 文章列表 -->
      <div class="posts-list">
        <article
          v-for="(item, index) in sortedPosts"
          :key="item.id"
          class="post-item puyu-card"
        >
          <div class="post-number">{{ index + 1 }}</div>
          <NuxtLink
            v-if="item.post"
            :to="`/posts/${item.post.slug}`"
            class="post-link"
          >
            <h3 class="post-title">{{ item.post.title }}</h3>
          </NuxtLink>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const slug = computed(() => {
  const params = route.params as { slug?: string | string[] };
  const param = params.slug;
  return typeof param === 'string' ? param : Array.isArray(param) ? param[0] : '';
});

const GET_SERIES = gql`
  query GetSeriesBySlug($slug: String!) {
    postSeriesBySlug(slug: $slug) {
      id
      title
      description
      postCount
      posts {
        id
        postId
        order
        post {
          id
          title
          slug
        }
      }
    }
  }
`;

const { result, loading, error } = useQuery(GET_SERIES, { slug: slug.value });

const series = computed(() => result.value?.postSeriesBySlug);

const sortedPosts = computed(() => {
  if (!series.value?.posts) return [];
  return [...series.value.posts].sort((a, b) => a.order - b.order);
});

useHead({
  title: computed(() => series.value?.title || '系列详情'),
});
</script>

<style scoped lang="scss">
.series-detail-page {
  padding: 2rem 0;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.series-content {
  max-width: 800px;
  margin: 0 auto;
}

.series-header {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: var(--puyu-border-radius);
  color: white;
}

.series-icon {
  font-size: 3rem;
  flex-shrink: 0;
}

.series-info {
  flex: 1;
}

.series-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
}

.series-description {
  font-size: 1.125rem;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  opacity: 0.9;
}

.series-meta {
  font-size: 0.9375rem;
  opacity: 0.8;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.post-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--puyu-shadow-intensity);
  }
}

.post-number {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 1.125rem;
  font-weight: 600;
  border-radius: 50%;
  flex-shrink: 0;
}

.post-link {
  flex: 1;
  text-decoration: none;
  color: inherit;
}

.post-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
  color: var(--puyu-heading-text);
  transition: color var(--puyu-transition-speed) ease;
  
  .post-link:hover & {
    color: var(--puyu-accent-color);
  }
}
</style>
