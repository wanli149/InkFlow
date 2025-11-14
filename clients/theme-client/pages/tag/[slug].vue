<template>
  <div class="tag-page">
    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error">
      <p>加载失败: {{ error.message }}</p>
    </div>
    
    <div v-else class="tag-content">
      <!-- 标签信息 -->
      <div class="tag-header">
        <h1 class="tag-title">
          <span class="tag-icon">#</span>
          {{ tag?.name || slug }}
        </h1>
        <p v-if="tag?.description" class="tag-description">
          {{ tag.description }}
        </p>
        <div class="tag-meta">
          <span class="post-count">{{ posts?.length || 0 }} 篇文章</span>
        </div>
      </div>

      <!-- 文章列表 -->
      <div v-if="posts && posts.length > 0" class="posts-grid">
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
        <p>该标签下暂无文章</p>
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

// GraphQL 查询
const TAG_QUERY = gql`
  query TagBySlug($slug: String!) {
    tagBySlug(slug: $slug) {
      id
      name
      slug
      description
    }
  }
`;

const POSTS_QUERY = gql`
  query Posts {
    posts(limit: 100) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      author
      tags {
        id
        slug
      }
    }
  }
`;

const { result: tagResult, loading: tagLoading, error: tagError } = useQuery(TAG_QUERY, {
  slug: slug.value,
});

const { result: postsResult, loading: postsLoading, error: postsError } = useQuery(POSTS_QUERY);

const tag = computed(() => tagResult.value?.tagBySlug);
const posts = computed(() => {
  const allPosts = postsResult.value?.posts || [];
  const tagSlug = slug.value;
  return allPosts.filter((post: any) => 
    post.tags?.some((t: any) => t.slug === tagSlug)
  );
});
const loading = computed(() => tagLoading.value || postsLoading.value);
const error = computed(() => tagError.value || postsError.value);

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

definePageMeta({
  title: '标签',
});
</script>

<style scoped lang="scss">
.tag-page {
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

.tag-header {
  margin-bottom: 3rem;
  text-align: center;
}

.tag-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.tag-icon {
  color: var(--accent-color, #3A5F5B);
  font-weight: 400;
}

.tag-description {
  font-size: 1.125rem;
  color: #666;
  margin-bottom: 1rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.tag-meta {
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
