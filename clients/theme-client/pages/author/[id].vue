<template>
  <div class="author-page">
    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error">
      <p>加载失败: {{ error.message }}</p>
    </div>
    
    <div v-else-if="author" class="author-content">
      <!-- 作者信息卡片 -->
      <div class="author-card">
        <div class="author-avatar">
          <img
            v-if="author.avatar"
            :src="author.avatar"
            :alt="author.displayName"
          />
          <div v-else class="avatar-placeholder">
            {{ author.displayName.charAt(0).toUpperCase() }}
          </div>
        </div>
        <div class="author-info">
          <h1 class="author-name">{{ author.displayName }}</h1>
          <p v-if="author.bio" class="author-bio">{{ author.bio }}</p>
          <div class="author-stats">
            <span class="stat-item">
              <strong>{{ posts?.length || 0 }}</strong> 篇文章
            </span>
          </div>
        </div>
      </div>

      <!-- 作者文章列表 -->
      <div class="author-posts">
        <h2 class="section-title">文章列表</h2>
        
        <div v-if="posts && posts.length > 0" class="posts-list">
          <article
            v-for="post in posts"
            :key="post.id"
            class="post-item"
          >
            <NuxtLink :to="`/posts/${post.id}`" class="post-link">
              <div class="post-main">
                <h3 class="post-title">{{ post.title }}</h3>
                <p v-if="post.excerpt" class="post-excerpt">
                  {{ post.excerpt }}
                </p>
                <div class="post-meta">
                  <span class="post-date">
                    {{ formatDate(post.publishedAt) }}
                  </span>
                  <span v-if="post.category" class="post-category">
                    · {{ post.category.name }}
                  </span>
                </div>
              </div>
              <div v-if="post.featuredImage" class="post-thumbnail">
                <OptimizedImage
                  :src="post.featuredImage"
                  :alt="post.title"
                  :width="200"
                  :height="120"
                />
              </div>
            </NuxtLink>
          </article>
        </div>

        <div v-else class="empty-state">
          <p>该作者暂无发布文章</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

const route = useRoute();
const authorId = computed(() => {
  const params = route.params as Record<string, string | string[]>;
  const idParam = params.id;
  return typeof idParam === 'string' ? idParam : (Array.isArray(idParam) ? idParam[0] : '') || '';
});

// GraphQL 查询
const AUTHOR_QUERY = gql`
  query User($authorId: ID!) {
    user(id: $authorId) {
      id
      displayName
      avatar
      bio
    }
  }
`;

const POSTS_BY_AUTHOR_QUERY = gql`
  query PostsByAuthor($authorId: ID!) {
    postsByAuthor(authorId: $authorId, limit: 50) {
      id
      title
      slug
      excerpt
      featuredImage
      publishedAt
      category {
        id
        name
      }
    }
  }
`;

const { result: authorResult, loading: authorLoading, error: authorError } = useQuery(AUTHOR_QUERY, {
  authorId: authorId.value,
});

const { result: postsResult, loading: postsLoading, error: postsError } = useQuery(POSTS_BY_AUTHOR_QUERY, {
  authorId: authorId.value,
});

const author = computed(() => authorResult.value?.user);
const posts = computed(() => postsResult.value?.postsByAuthor || []);
const loading = computed(() => authorLoading.value || postsLoading.value);
const error = computed(() => authorError.value || postsError.value);

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

definePageMeta({
  title: '作者',
});
</script>

<style scoped lang="scss">
.author-page {
  max-width: 1000px;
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

.author-card {
  display: flex;
  gap: 2rem;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 3rem;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}

.author-avatar {
  flex-shrink: 0;

  img,
  .avatar-placeholder {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
  }

  .avatar-placeholder {
    background: var(--accent-color, #3A5F5B);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    font-weight: 600;
  }
}

.author-info {
  flex: 1;
}

.author-name {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.author-bio {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.author-stats {
  display: flex;
  gap: 2rem;
  color: #999;
  font-size: 0.875rem;
}

.stat-item strong {
  color: var(--accent-color, #3A5F5B);
  font-size: 1.125rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #eee;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.post-item {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

.post-link {
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  text-decoration: none;
  color: inherit;

  @media (max-width: 640px) {
    flex-direction: column;
  }
}

.post-main {
  flex: 1;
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
  margin-bottom: 0.75rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  font-size: 0.75rem;
  color: #999;
}

.post-category {
  color: var(--accent-color, #3A5F5B);
}

.post-thumbnail {
  flex-shrink: 0;
  width: 200px;
  height: 120px;
  border-radius: 6px;
  overflow: hidden;
  background: #f5f5f5;

  @media (max-width: 640px) {
    width: 100%;
    height: 200px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #999;
}
</style>
