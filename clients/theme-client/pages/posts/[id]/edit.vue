<template>
  <div class="post-edit-page">
    <div class="puyu-content">
      <div class="page-header">
        <h1>编辑文章</h1>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>加载文章中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="loadError" class="error-state">
        <p>{{ loadError }}</p>
        <NuxtLink to="/posts/my" class="puyu-button secondary">
          返回我的文章
        </NuxtLink>
      </div>
      
      <!-- 编辑表单 -->
      <form v-else @submit.prevent="handleSubmit" class="post-form">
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
            {{ submitting ? '保存中...' : '保存更改' }}
          </button>
          <button
            v-if="form.status === 'PUBLISHED'"
            type="button"
            @click="saveDraft"
            class="puyu-button secondary"
            :disabled="submitting"
          >
            转为草稿
          </button>
          <button
            v-else
            type="button"
            @click="publishPost"
            class="puyu-button"
            :disabled="submitting"
          >
            发布文章
          </button>
          <NuxtLink to="/posts/my" class="puyu-button secondary">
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
import { ref, onMounted } from 'vue';
import gql from 'graphql-tag';

definePageMeta({
  title: '编辑文章',
  middleware: 'auth',
});

const route = useRoute();
const postId = (() => {
  const params = route.params as { id?: string | string[] };
  const id = params.id;
  if (!id) return '';
  return Array.isArray(id) ? id[0] : id;
})();

const GET_POST = gql`
  query GetPost($id: ID!) {
    post(id: $id) {
      id
      title
      excerpt
      content
      categoryId
      tags
      accessLevel
      resourceLinks {
        title
        url
        type
        description
      }
      status
    }
  }
`;

const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
      slug
    }
  }
`;

const UPDATE_POST = gql`
  mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
    updatePost(id: $id, input: $input) {
      id
      title
      slug
      status
    }
  }
`;

const loading = ref(true);
const loadError = ref('');
const submitting = ref(false);
const error = ref('');
const categories = ref<any[]>([]);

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
  status: 'DRAFT',
});

const tagsInput = ref('');

// 加载文章数据
const loadPost = async () => {
  loading.value = true;
  loadError.value = '';

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo Client not initialized');
    }

    // 加载文章
    const postResult = await apolloClient.query({
      query: GET_POST,
      variables: { id: postId },
      fetchPolicy: 'network-only',
    });

    if (!postResult.data?.post) {
      throw new Error('文章不存在');
    }

    const post = postResult.data.post;
    
    // 填充表单
    form.value = {
      title: post.title || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      categoryId: post.categoryId || '',
      accessLevel: post.accessLevel || 'PUBLIC',
      resourceLinks: post.resourceLinks || [],
      status: post.status || 'DRAFT',
    };

    tagsInput.value = (post.tags || []).join(', ');

    // 加载分类
    const categoriesResult = await apolloClient.query({
      query: GET_CATEGORIES,
      fetchPolicy: 'cache-first',
    });

    categories.value = categoriesResult.data?.categories || [];
  } catch (err: any) {
    loadError.value = err.message || '加载文章失败';
    console.error('Load post error:', err);
  } finally {
    loading.value = false;
  }
};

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

const handleSubmit = async () => {
  await savePost(form.value.status);
};

const saveDraft = async () => {
  await savePost('DRAFT');
};

const publishPost = async () => {
  await savePost('PUBLISHED');
};

const savePost = async (status: string) => {
  error.value = '';
  submitting.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo Client not initialized');
    }

    const tags = tagsInput.value
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const result = await apolloClient.mutate({
      mutation: UPDATE_POST,
      variables: {
        id: postId,
        input: {
          title: form.value.title,
          excerpt: form.value.excerpt,
          content: form.value.content,
          categoryId: form.value.categoryId || null,
          tags,
          accessLevel: form.value.accessLevel,
          resourceLinks: form.value.resourceLinks.filter(l => l.title && l.url),
          status,
        },
      },
    });

    if (result?.data?.updatePost) {
      form.value.status = status;
      alert(status === 'PUBLISHED' ? '文章已发布！' : '更改已保存！');
      
      if (status === 'PUBLISHED') {
        navigateTo(`/posts/${postId}`);
      }
    }
  } catch (err: any) {
    error.value = err.message || '保存失败，请重试';
    console.error('Save post error:', err);
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadPost();
});
</script>

<style scoped lang="scss">
.post-edit-page {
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

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid rgba(58, 95, 91, 0.1);
    border-top-color: var(--puyu-accent-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
  }
  
  p {
    color: #666;
    font-size: 0.9375rem;
    margin-bottom: 1rem;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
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
