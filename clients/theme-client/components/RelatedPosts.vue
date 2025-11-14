<template>
  <div v-if="posts.length > 0" class="related-posts">
    <h2 class="section-title">{{ title }}</h2>
    
    <div class="posts-grid">
      <article v-for="post in posts" :key="post.id" class="post-card puyu-card">
        <NuxtLink :to="`/posts/${post.slug}`" class="post-link">
          <h3 class="post-title">{{ post.title }}</h3>
          
          <p v-if="post.excerpt" class="post-excerpt">
            {{ post.excerpt }}
          </p>
          
          <div class="post-meta">
            <span v-if="post.publishedAt" class="post-date">
              {{ formatDate(post.publishedAt) }}
            </span>
            <span v-if="post.viewCount" class="post-views">
              {{ post.viewCount }} 次阅读
            </span>
          </div>
        </NuxtLink>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

interface Props {
  postId: string;
  limit?: number;
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  limit: 5,
  title: '相关文章推荐',
});

const GET_RELATED_POSTS = gql`
  query GetRelatedPosts($postId: ID!, $limit: Int) {
    relatedPosts(postId: $postId, limit: $limit) {
      id
      title
      slug
      excerpt
      publishedAt
      viewCount
    }
  }
`;

const { result } = useQuery(GET_RELATED_POSTS, {
  postId: props.postId,
  limit: props.limit,
});

const posts = computed(() => result.value?.relatedPosts || []);

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
</script>

<style scoped lang="scss">
.related-posts {
  margin-top: 3rem;
  padding-top: 3rem;
  border-top: 1px solid var(--puyu-border-color);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--puyu-heading-text);
  margin-bottom: 1.5rem;
}

.posts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.post-card {
  padding: 1.5rem;
  transition: all var(--puyu-transition-speed) ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--puyu-shadow-intensity);
  }
}

.post-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.post-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--puyu-heading-text);
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  
  .post-link:hover & {
    color: var(--puyu-accent-color);
  }
}

.post-excerpt {
  font-size: 0.9375rem;
  color: #666;
  line-height: 1.6;
  margin: 0 0 0.75rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.875rem;
  color: #999;
}

.post-date,
.post-views {
  // 元信息样式
}
</style>
