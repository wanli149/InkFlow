<template>
  <div class="archive-page">
    <Breadcrumb />
    
    <div class="archive-header">
      <h1 class="page-title">文章归档</h1>
      <p class="page-subtitle">按时间浏览所有文章</p>
    </div>

    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>加载失败: {{ error.message }}</p>
    </div>

    <div v-else-if="groupedPosts && Object.keys(groupedPosts).length > 0" class="archive-content">
      <div
        v-for="(posts, yearMonth) in groupedPosts"
        :key="yearMonth"
        class="archive-group"
      >
        <h2 class="group-title">{{ yearMonth }}</h2>
        <div class="posts-list">
          <article
            v-for="post in posts"
            :key="post.id"
            class="post-item"
          >
            <NuxtLink :to="`/posts/${post.id}`" class="post-link">
              <time class="post-date">
                {{ formatDay(post.publishedAt) }}
              </time>
              <h3 class="post-title">{{ post.title }}</h3>
              <div class="post-meta">
                <span v-if="post.category" class="post-category">
                  {{ post.category.name }}
                </span>
                <span v-if="post.accessLevel !== 'PUBLIC'" class="post-badge">
                  {{ getAccessLevelLabel(post.accessLevel) }}
                </span>
              </div>
            </NuxtLink>
          </article>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>暂无文章</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@vue/apollo-composable';
import gql from 'graphql-tag';

// GraphQL 查询
const ARCHIVE_POSTS_QUERY = gql`
  query ArchivePosts {
    posts {
      id
      title
      slug
      publishedAt
      accessLevel
      category {
        id
        name
      }
    }
  }
`;

const { result, loading, error } = useQuery(ARCHIVE_POSTS_QUERY);

const posts = computed(() => {
  const allPosts = result.value?.posts || [];
  // 按发布时间降序排序
  return [...allPosts].sort((a: any, b: any) => {
    const dateA = new Date(a.publishedAt || a.createdAt).getTime();
    const dateB = new Date(b.publishedAt || b.createdAt).getTime();
    return dateB - dateA;
  });
});

// 按年月分组
const groupedPosts = computed(() => {
  const groups: Record<string, any[]> = {};
  
  posts.value.forEach((post: any) => {
    if (!post.publishedAt) return;
    
    const date = new Date(post.publishedAt);
    const yearMonth = `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`;
    
    if (!groups[yearMonth]) {
      groups[yearMonth] = [];
    }
    
    groups[yearMonth].push(post);
  });
  
  return groups;
});

// 格式化日期（只显示日）
const formatDay = (date: string) => {
  if (!date) return '';
  return new Date(date).getDate() + '日';
};

// 访问级别标签
const getAccessLevelLabel = (level: string) => {
  const labels: Record<string, string> = {
    PAID: '付费',
    SUBSCRIBER_ONLY: '会员',
    PREMIUM_ONLY: '高级会员',
  };
  return labels[level] || level;
};

useHead({
  title: '文章归档',
  meta: [
    {
      name: 'description',
      content: '按时间浏览所有文章',
    },
  ],
});

definePageMeta({
  title: '归档',
});
</script>

<style scoped lang="scss">
.archive-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.archive-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  color: #666;
  font-size: 1.125rem;
}

.loading,
.error,
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.error {
  color: #dc2626;
}

.archive-content {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.archive-group {
  border-left: 3px solid var(--accent-color, #3A5F5B);
  padding-left: 2rem;
}

.group-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--accent-color, #3A5F5B);
  margin-bottom: 1.5rem;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    left: -2.375rem;
    top: 50%;
    transform: translateY(-50%);
    width: 0.75rem;
    height: 0.75rem;
    background: var(--accent-color, #3A5F5B);
    border-radius: 50%;
  }
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.post-item {
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    left: -2.25rem;
    top: 1.25rem;
    width: 0.5rem;
    height: 0.5rem;
    background: #d1d5db;
    border-radius: 50%;
  }
}

.post-link {
  display: grid;
  grid-template-columns: 3rem 1fr;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: white;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}

.post-date {
  font-size: 0.875rem;
  color: #999;
  font-weight: 500;
  text-align: center;
  padding-top: 0.25rem;

  @media (max-width: 640px) {
    text-align: left;
  }
}

.post-title {
  font-size: 1.125rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.post-meta {
  display: flex;
  gap: 0.75rem;
  font-size: 0.75rem;
  color: #999;
}

.post-category {
  color: var(--accent-color, #3A5F5B);
}

.post-badge {
  padding: 0.125rem 0.5rem;
  background: #fef3c7;
  color: #92400e;
  border-radius: 4px;
  font-weight: 500;
}

@media (max-width: 640px) {
  .archive-group {
    padding-left: 1.5rem;
  }

  .group-title::before {
    left: -1.875rem;
  }

  .post-item::before {
    left: -1.75rem;
  }
}
</style>
