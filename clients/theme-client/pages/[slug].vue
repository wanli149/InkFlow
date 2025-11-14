<template>
  <div class="page-view">
    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="puyu-content py-12">
      <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <h2 class="text-xl font-bold text-red-800 mb-2">页面加载失败</h2>
        <p class="text-red-600">{{ error }}</p>
        <NuxtLink to="/" class="mt-4 inline-block text-indigo-600 hover:text-indigo-800">
          返回首页
        </NuxtLink>
      </div>
    </div>

    <!-- 页面内容 -->
    <div v-else-if="page" class="puyu-content">
      <div :class="['page-container', { 'with-sidebar': page.enableSidebar && showSidebar }]">
        <!-- 主内容区 -->
        <article class="puyu-article">
          <!-- 特色图片 -->
          <div v-if="page.featuredImage" class="featured-image mb-6">
            <img :src="page.featuredImage" :alt="page.title" class="w-full rounded-lg" />
          </div>

          <!-- 标题 -->
          <h1 class="page-title">{{ page.title }}</h1>

          <!-- 摘要 -->
          <div v-if="page.excerpt" class="page-excerpt">
            {{ page.excerpt }}
          </div>

          <!-- 内容 -->
          <div class="page-content prose prose-lg max-w-none" v-html="page.content"></div>

          <!-- 评论区 -->
          <div v-if="page.enableComments" class="mt-12 pt-8 border-t border-gray-200">
            <CommentSection :postId="page.id" />
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

const route = useRoute();
const slug = computed(() => {
  const slugParam = (route.params as { slug?: string | string[] }).slug;
  return Array.isArray(slugParam) ? slugParam[0] : (slugParam || '');
});

const page = ref<any>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const GET_PAGE = gql`
  query GetPage($slug: String!) {
    page(slug: $slug) {
      id
      title
      slug
      content
      excerpt
      template
      accessLevel
      status
      featuredImage
      enableComments
      enableSidebar
      metaTitle
      metaDescription
      metaKeywords
      publishedAt
      createdAt
      updatedAt
    }
  }
`;

const loadPage = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_PAGE,
      variables: { slug: slug.value },
      fetchPolicy: 'network-only',
    });

    page.value = result.data?.page;

    if (!page.value) {
      error.value = '页面不存在';
      return;
    }

    // 检查页面是否已发布
    if (page.value.status !== 'PUBLISHED') {
      error.value = '页面未发布或已归档';
      return;
    }

    // 设置SEO
    useHead({
      title: page.value.metaTitle || page.value.title,
      meta: [
        {
          name: 'description',
          content: page.value.metaDescription || page.value.excerpt || '',
        },
        {
          name: 'keywords',
          content: page.value.metaKeywords || '',
        },
      ],
    });
  } catch (err: any) {
    error.value = err.message || '加载页面失败';
    console.error('Load page error:', err);
  } finally {
    loading.value = false;
  }
};

// 根据模板决定是否显示侧边栏
const showSidebar = computed(() => {
  if (!page.value) return false;
  
  // 全宽模板不显示侧边栏
  if (page.value.template === 'full-width' || page.value.template === 'landing-page') {
    return false;
  }
  
  return page.value.enableSidebar;
});

onMounted(() => {
  loadPage();
});

// 监听路由变化
watch(() => (route.params as { slug?: string | string[] }).slug, (newSlug) => {
  if (newSlug) {
    loadPage();
  }
});
</script>

<style scoped lang="scss">
.page-view {
  padding: 2rem 0;
}

.page-container {
  display: grid;
  gap: 2rem;
  
  &.with-sidebar {
    grid-template-columns: 1fr 300px;
    
    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 1rem;
  color: var(--puyu-heading-text);
}

.page-excerpt {
  font-size: 1.125rem;
  color: #666;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--puyu-border-color);
}

.page-content {
  line-height: 1.8;
  color: var(--puyu-body-text);
  
  :deep(h2) {
    font-size: 1.875rem;
    font-weight: 600;
    margin-top: 2rem;
    margin-bottom: 1rem;
    color: var(--puyu-heading-text);
  }
  
  :deep(h3) {
    font-size: 1.5rem;
    font-weight: 600;
    margin-top: 1.5rem;
    margin-bottom: 0.75rem;
    color: var(--puyu-heading-text);
  }
  
  :deep(p) {
    margin-bottom: 1rem;
  }
  
  :deep(ul), :deep(ol) {
    margin-bottom: 1rem;
    padding-left: 2rem;
  }
  
  :deep(li) {
    margin-bottom: 0.5rem;
  }
  
  :deep(a) {
    color: var(--puyu-accent-color);
    text-decoration: underline;
    
    &:hover {
      opacity: 0.8;
    }
  }
  
  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 1.5rem 0;
  }
  
  :deep(blockquote) {
    border-left: 4px solid var(--puyu-accent-color);
    padding-left: 1rem;
    margin: 1.5rem 0;
    color: #666;
    font-style: italic;
  }
  
  :deep(code) {
    background-color: #f5f5f5;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
  }
  
  :deep(pre) {
    background-color: #f5f5f5;
    padding: 1rem;
    border-radius: 8px;
    overflow-x: auto;
    margin: 1.5rem 0;
    
    code {
      background-color: transparent;
      padding: 0;
    }
  }
}

.page-sidebar {
  @media (max-width: 768px) {
    display: none;
  }
}

.featured-image {
  img {
    width: 100%;
    height: auto;
    object-fit: cover;
    max-height: 400px;
  }
}
</style>
