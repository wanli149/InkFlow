<template>
  <div class="post-create-page">
    <div class="puyu-content">
      <div class="page-header">
        <h1>创建文章</h1>
      </div>
      
      <form @submit.prevent="handleSubmit" class="post-form">
        <!-- 基本信息 -->
        <div class="form-section">
          <h2>基本信息</h2>
          
          <div class="form-group">
            <label for="title">标题 *</label>
            <input
              id="title"
              v-model="form.title"
              type="text"
              required
              placeholder="输入文章标题"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="excerpt">摘要</label>
            <textarea
              id="excerpt"
              v-model="form.excerpt"
              rows="3"
              placeholder="输入文章摘要（可选）"
              class="form-textarea"
            ></textarea>
          </div>
        </div>
        
        <!-- 内容编辑 -->
        <div class="form-section">
          <h2>文章内容</h2>
          <TiptapEditor v-model="form.content" />
        </div>
        
        <!-- 分类和标签 -->
        <div class="form-section">
          <h2>分类和标签</h2>
          
          <div class="form-row">
            <div class="form-group">
              <label for="category">分类</label>
              <select id="category" v-model="form.categoryId" class="form-select">
                <option value="">选择分类</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="tags">标签</label>
              <input
                id="tags"
                v-model="tagsInput"
                type="text"
                placeholder="输入标签，用逗号分隔"
                class="form-input"
              />
            </div>
          </div>
        </div>
        
        <!-- 访问控制 -->
        <div class="form-section">
          <h2>访问控制</h2>
          
          <div class="form-group">
            <label for="accessLevel">访问级别</label>
            <select id="accessLevel" v-model="form.accessLevel" class="form-select">
              <option value="PUBLIC">公开</option>
              <option value="PAID">付费</option>
              <option value="TIER_1">基础会员</option>
              <option value="TIER_2">高级会员</option>
              <option value="TIER_3">VIP 会员</option>
            </select>
            <p class="form-hint">
              选择谁可以访问这篇文章
            </p>
          </div>
        </div>
        
        <!-- 外部资源 -->
        <div class="form-section">
          <h2>外部资源链接</h2>
          
          <div v-for="(link, index) in form.resourceLinks" :key="index" class="resource-link-item">
            <div class="form-row">
              <div class="form-group">
                <input
                  v-model="link.title"
                  type="text"
                  placeholder="资源标题"
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <input
                  v-model="link.url"
                  type="url"
                  placeholder="资源 URL"
                  class="form-input"
                />
              </div>
              <button
                type="button"
                @click="removeResourceLink(index)"
                class="remove-button"
              >
                删除
              </button>
            </div>
            <div class="form-row">
              <div class="form-group">
                <input
                  v-model="link.type"
                  type="text"
                  placeholder="资源类型（如：下载、参考）"
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <input
                  v-model="link.description"
                  type="text"
                  placeholder="资源描述（可选）"
                  class="form-input"
                />
              </div>
            </div>
          </div>
          
          <button
            type="button"
            @click="addResourceLink"
            class="puyu-button secondary"
          >
            添加资源链接
          </button>
        </div>
        
        <!-- 提交按钮 -->
        <div class="form-actions">
          <button type="submit" class="puyu-button" :disabled="submitting">
            {{ submitting ? '发布中...' : '发布文章' }}
          </button>
          <button
            type="button"
            @click="saveDraft"
            class="puyu-button secondary"
            :disabled="submitting"
          >
            保存草稿
          </button>
          <NuxtLink to="/dashboard" class="puyu-button secondary">
            取消
          </NuxtLink>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuery, useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';

definePageMeta({
  title: '创建文章',
  middleware: 'auth',
});

const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
      slug
    }
  }
`;

const CREATE_POST = gql`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      id
      title
      slug
      status
    }
  }
`;

const PUBLISH_POST = gql`
  mutation PublishPost($id: ID!) {
    publishPost(id: $id) {
      id
      title
      slug
      status
    }
  }
`;

// 使用 useQuery 加载分类
const { result: categoriesResult } = useQuery(GET_CATEGORIES, null, {
  fetchPolicy: 'cache-first',
});
const categories = computed(() => categoriesResult.value?.categories || []);

const submitting = ref(false);

const form = ref({
  title: '',
  excerpt: '',
  content: '',
  categoryId: '',
  accessLevel: 'PUBLIC',
  resourceLinks: [] as Array<{
    title: string;
    url: string;
    type: string;
    description: string;
  }>,
});

const tagsInput = ref('');
const error = ref('');

const addResourceLink = () => {
  form.value.resourceLinks.push({
    title: '',
    url: '',
    type: '',
    description: '',
  });
};

const removeResourceLink = (index: number) => {
  form.value.resourceLinks.splice(index, 1);
};

const { mutate: createPost } = useMutation(CREATE_POST);
const { mutate: publishPost } = useMutation(PUBLISH_POST);

// 生成 slug 的辅助函数
const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 200) || `post-${Date.now()}`;
};

const handleSubmit = async () => {
  error.value = '';
  submitting.value = true;
  
  try {
    // 生成 slug
    const slug = generateSlug(form.value.title);
    
    // 1. 先创建文章（草稿状态）
    const createResult = await createPost({
      input: {
        title: form.value.title,
        slug,
        excerpt: form.value.excerpt,
        content: form.value.content,
        categoryId: form.value.categoryId || null,
        tagIds: [],
        accessLevel: form.value.accessLevel,
        resourceLinks: form.value.resourceLinks.filter(l => l.title && l.url),
      },
    });
    
    if (createResult?.data?.createPost) {
      const postId = createResult.data.createPost.id;
      const postSlug = createResult.data.createPost.slug;
      
      // 2. 发布文章
      const publishResult = await publishPost({ id: postId });
      
      if (publishResult?.data?.publishPost) {
        // 使用创建时返回的 slug，因为发布不会改变 slug
        const finalSlug = publishResult.data.publishPost.slug || postSlug;
        alert('文章发布成功！');
        navigateTo(`/posts/${finalSlug}`);
      }
    }
  } catch (err: any) {
    error.value = err.message || '发布失败，请重试';
  } finally {
    submitting.value = false;
  }
};

const saveDraft = async () => {
  error.value = '';
  submitting.value = true;
  
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo Client not initialized');
    }
    
    // 生成 slug
    const slug = generateSlug(form.value.title);
    
    const result = await apolloClient.mutate({
      mutation: CREATE_POST,
      variables: {
        input: {
          title: form.value.title,
          slug,
          excerpt: form.value.excerpt,
          content: form.value.content,
          categoryId: form.value.categoryId || null,
          tagIds: [],
          accessLevel: form.value.accessLevel,
          resourceLinks: form.value.resourceLinks.filter(l => l.title && l.url),
        },
      },
    });
    
    if (result?.data?.createPost) {
      const postSlug = result.data.createPost.slug;
      alert('草稿保存成功！');
      // 跳转到文章详情页查看草稿
      navigateTo(`/posts/${postSlug}`);
    }
  } catch (err: any) {
    error.value = err.message || '保存失败，请重试';
  } finally {
    submitting.value = false;
  }
};

// Categories are loaded automatically via useQuery
</script>

<style scoped lang="scss">
.post-create-page {
  padding: 2rem 0;
}

.page-header {
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0;
    color: var(--puyu-heading-text);
  }
}

.post-form {
  max-width: 900px;
  margin: 0 auto;
}

.form-section {
  background-color: var(--puyu-secondary-background);
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  padding: 2rem;
  margin-bottom: 2rem;
  
  h2 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 1.5rem 0;
    color: var(--puyu-heading-text);
  }
}

.form-group {
  margin-bottom: 1.5rem;
  flex: 1;
  
  label {
    display: block;
    font-size: 0.9375rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: var(--puyu-heading-text);
  }
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--puyu-border-color);
  border-radius: var(--puyu-border-radius);
  font-size: 1rem;
  font-family: var(--puyu-font-stack);
  transition: border-color var(--puyu-transition-speed) ease;
  
  &:focus {
    outline: none;
    border-color: var(--puyu-accent-color);
  }
}

.form-textarea {
  resize: vertical;
}

.form-hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #666;
}

.form-row {
  display: flex;
  gap: 1rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
}

.resource-link-item {
  padding: 1rem;
  background-color: #f9f9f9;
  border-radius: var(--puyu-border-radius);
  margin-bottom: 1rem;
}

.remove-button {
  padding: 0.75rem 1rem;
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: var(--puyu-border-radius);
  cursor: pointer;
  font-size: 0.875rem;
  transition: opacity var(--puyu-transition-speed) ease;
  
  &:hover {
    opacity: 0.9;
  }
}

.form-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  
  button, a {
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.error-message {
  margin-top: 1rem;
  padding: 1rem;
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: var(--puyu-border-radius);
  color: #c00;
}
</style>
