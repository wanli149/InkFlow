<template>
  <div class="category-page">
    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error">
      <p>加载失败: {{ error }}</p>
    </div>
    
    <div v-else class="category-content">
      <!-- 分类信息 -->
      <div class="category-header">
        <h1 class="category-title">{{ category?.name || slug }}</h1>
        <p v-if="category?.description" class="category-description">
          {{ category.description }}
        </p>
        <div class="category-meta">
          <span class="post-count">{{ posts.length }} 篇文章</span>
        </div>
      </div>

      <!-- 文章列表 -->
      <div v-if="posts.length > 0" class="posts-grid">
        <article
          v-for="post in posts"
          :key="post.id"
          class="post-card"
        >
          <NuxtLink :to="`/posts/${post.id}`" class="post-link">
            <div v-if="post.featuredImage" class="post-image">
              <OptimizedImage
                :src="post.featuredImage"
                :alt="post.title"
                :width="400"
                :height="250"
              />
            </div>
            <div class="post-content">
              <h2 class="post-title">{{ post.title }}</h2>
              <p v-if="post.excerpt" class="post-excerpt">
                {{ post.excerpt }}
              </p>
              <div class="post-meta">
                <span class="post-date">
                  {{ formatDate(post.publishedAt) }}
                </span>
                <span v-if="post.author" class="post-author">
                  · {{ post.author.displayName }}
                </span>
              </div>
            </div>
          </NuxtLink>
        </article>
      </div>

      <div v-else class="empty-state">
        <p>该分类下暂无文章</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const slug = computed(() => {
  const params = route.params as Record<string, string | string[]>;
  const slugParam = params.slug;
  return typeof slugParam === 'string' ? slugParam : (Array.isArray(slugParam) ? slugParam[0] : '') || '';
});

const CATEGORY_WITH_POSTS_QUERY = gql`
  query CategoryWithPosts($slug: String!) {
    categoryBySlug(slug: $slug) {
      id
      name
      slug
      description
    }
    posts(categoryId: $categoryId, limit: 50, status: PUBLISHED) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      author
    }
  }
`;

// 先获取分类信息
const { result: categoryResult, loading: categoryLoading, error: categoryError } = useQuery(
  gql`
    query CategoryBySlug($slug: String!) {
      categoryBySlug(slug: $slug) {
        id
        name
        slug
        description
      }
    }
  `,
  {
    slug: slug.value,
  }
);

const category = computed(() => categoryResult.value?.categoryBySlug);

// 当分类加载完成后，获取该分类的文章
const categoryId = computed(() => category.value?.id);
const { result: postsResult, loading: postsLoading, error: postsError } = useQuery(
  gql`
    query PostsByCategory($categoryId: ID!) {
      posts(categoryId: $categoryId, limit: 50, status: PUBLISHED) {
        id
        title
        slug
        excerpt
        featuredImage
        publishedAt
        author
      }
    }
  `,
  () => ({
    categoryId: categoryId.value,
  }),
  {
    enabled: categoryId,
  }
);

const posts = computed(() => postsResult.value?.posts || []);
const loading = computed(() => categoryLoading.value || postsLoading.value);
const error = computed(() => categoryError.value || postsError.value);

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

definePageMeta({
  title: '分类',
});
</script>

<style scoped lang="scss">
.category-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.loading,
.error {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error {
  color: #dc2626;
}

.category-header {
  margin-bottom: 3rem;
  text-align: center;
}

.category-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.category-description {
  font-size: 1.125rem;
  color: #666;
  margin-bottom: 1rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.category-meta {
  color: #999;
  font-size: 0.875rem;
}

.posts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
}

.post-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
}

.post-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.post-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
  background: #f5f5f5;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.post-content {
  padding: 1.5rem;
}

.post-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.post-excerpt {
  color: #666;
  font-size: 0.875rem;
  line-height: 1.6;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  font-size: 0.75rem;
  color: #999;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #999;
}
</style>
