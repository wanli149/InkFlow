<template>
  <div>
    <!-- 加载状态 -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p class="mt-2 text-sm text-gray-600">加载中...</p>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <p class="text-sm text-red-800">加载失败: {{ error }}</p>
      <button
        @click="loadComments"
        class="mt-2 text-sm text-red-700 hover:text-red-800 underline"
      >
        重试
      </button>
    </div>

    <!-- 页面内容 -->
    <div v-else>
    <!-- 页面标题 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">评论管理</h1>
      <p class="mt-1 text-sm text-gray-600">管理和审核用户评论</p>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-4 mb-6">
      <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0 bg-blue-100 rounded-lg p-3">
            <ChatBubbleLeftRightIcon class="h-6 w-6 text-blue-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">全部评论</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.total }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
            <ClockIcon class="h-6 w-6 text-yellow-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">待审核</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.pending }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0 bg-green-100 rounded-lg p-3">
            <CheckCircleIcon class="h-6 w-6 text-green-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">已批准</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.approved }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0 bg-red-100 rounded-lg p-3">
            <XCircleIcon class="h-6 w-6 text-red-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">已拒绝</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.rejected }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="bg-white rounded-lg shadow p-4 mb-6">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
          <select v-model="filters.status" class="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary">
            <option value="">全部状态</option>
            <option value="pending">待审核</option>
            <option value="approved">已批准</option>
            <option value="rejected">已拒绝</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">排序</label>
          <select v-model="filters.sortBy" class="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary">
            <option value="newest">最新</option>
            <option value="oldest">最早</option>
          </select>
        </div>

        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-gray-700 mb-1">搜索</label>
          <div class="relative">
            <input
              v-model="filters.search"
              type="text"
              placeholder="搜索评论内容或用户名..."
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary pl-10"
            />
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>
    </div>

    <!-- 批量操作 -->
    <div v-if="selectedComments.length > 0" class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium text-blue-900">
          已选择 {{ selectedComments.length }} 条评论
        </span>
        <div class="flex gap-2">
          <button
            @click="batchApprove"
            class="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
          >
            批量批准
          </button>
          <button
            @click="batchReject"
            class="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700"
          >
            批量拒绝
          </button>
          <button
            @click="batchDelete"
            class="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
          >
            批量删除
          </button>
        </div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  @change="toggleSelectAll"
                  class="rounded border-gray-300 text-primary focus:ring-primary"
                />
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                用户
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                评论内容
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                文章
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                时间
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="comment in filteredComments" :key="comment.id" class="hover:bg-gray-50">
              <td class="px-6 py-4">
                <input
                  type="checkbox"
                  :checked="selectedComments.includes(comment.id)"
                  @change="toggleSelect(comment.id)"
                  class="rounded border-gray-300 text-primary focus:ring-primary"
                />
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <UserIcon class="h-6 w-6 text-gray-500" />
                    </div>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-900">{{ comment.author }}</p>
                    <p class="text-sm text-gray-500">{{ comment.email }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <p class="text-sm text-gray-900 line-clamp-2">{{ comment.content }}</p>
                <button
                  v-if="comment.content.length > 100"
                  @click="viewComment(comment)"
                  class="text-sm text-primary hover:text-primary-dark mt-1"
                >
                  查看全部
                </button>
              </td>
              <td class="px-6 py-4">
                <p class="text-sm text-gray-900">{{ comment.postTitle }}</p>
              </td>
              <td class="px-6 py-4">
                <span
                  :class="{
                    'bg-yellow-100 text-yellow-800': comment.status === 'PENDING',
                    'bg-green-100 text-green-800': comment.status === 'APPROVED',
                    'bg-red-100 text-red-800': comment.status === 'REJECTED'
                  }"
                  class="px-2 py-1 text-xs font-medium rounded-full"
                >
                  {{ getStatusText(comment.status) }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ formatDate(comment.createdAt) }}
              </td>
              <td class="px-6 py-4 text-right text-sm font-medium">
                <div class="flex justify-end gap-2">
                  <button
                    v-if="comment.status === 'PENDING'"
                    @click="approveComment(comment.id)"
                    class="text-green-600 hover:text-green-900"
                    title="批准"
                  >
                    <CheckIcon class="h-5 w-5" />
                  </button>
                  <button
                    v-if="comment.status === 'PENDING'"
                    @click="rejectComment(comment.id)"
                    class="text-yellow-600 hover:text-yellow-900"
                    title="拒绝"
                  >
                    <XMarkIcon class="h-5 w-5" />
                  </button>
                  <button
                    @click="deleteComment(comment.id)"
                    class="text-red-600 hover:text-red-900"
                    title="删除"
                  >
                    <TrashIcon class="h-5 w-5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredComments.length === 0" class="text-center py-12">
        <ChatBubbleLeftRightIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">暂无评论</h3>
        <p class="mt-1 text-sm text-gray-500">还没有用户评论</p>
      </div>
    </div>

    <!-- 评论详情模态框 -->
    <div v-if="selectedComment" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click="selectedComment = null">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 p-6" @click.stop>
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-lg font-medium text-gray-900">评论详情</h3>
          <button @click="selectedComment = null" class="text-gray-400 hover:text-gray-500">
            <XMarkIcon class="h-6 w-6" />
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">用户</label>
            <p class="text-sm text-gray-900">{{ selectedComment.author }} ({{ selectedComment.email }})</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">文章</label>
            <p class="text-sm text-gray-900">{{ selectedComment.postTitle }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">评论内容</label>
            <p class="text-sm text-gray-900 whitespace-pre-wrap">{{ selectedComment.content }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <span
              :class="{
                'bg-yellow-100 text-yellow-800': selectedComment.status === 'PENDING',
                'bg-green-100 text-green-800': selectedComment.status === 'APPROVED',
                'bg-red-100 text-red-800': selectedComment.status === 'REJECTED'
              }"
              class="px-2 py-1 text-xs font-medium rounded-full"
            >
              {{ getStatusText(selectedComment.status) }}
            </span>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">发布时间</label>
            <p class="text-sm text-gray-900">{{ formatDate(selectedComment.createdAt) }}</p>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button
            v-if="selectedComment.status === 'PENDING'"
            @click="approveComment(selectedComment.id); selectedComment = null"
            class="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
          >
            批准
          </button>
          <button
            v-if="selectedComment.status === 'PENDING'"
            @click="rejectComment(selectedComment.id); selectedComment = null"
            class="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700"
          >
            拒绝
          </button>
          <button
            @click="deleteComment(selectedComment.id); selectedComment = null"
            class="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
          >
            删除
          </button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ChatBubbleLeftRightIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  UserIcon,
  CheckIcon,
  XMarkIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

interface Comment {
  id: string;
  author: string;
  email: string;
  content: string;
  postTitle: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SPAM';
  createdAt: string;
}

// GraphQL 查询
const ALL_COMMENTS_QUERY = gql`
  query AllComments($status: CommentStatus) {
    allComments(status: $status) {
      id
      content
      status
      createdAt
      authorId
      postId
    }
  }
`;

const UPDATE_COMMENT_STATUS = gql`
  mutation UpdateCommentStatus($input: UpdateCommentStatusInput!) {
    updateCommentStatus(input: $input) {
      id
      status
    }
  }
`;

const BATCH_UPDATE_STATUS = gql`
  mutation BatchUpdateCommentStatus($ids: [ID!]!, $status: CommentStatus!) {
    batchUpdateCommentStatus(ids: $ids, status: $status)
  }
`;

const DELETE_COMMENT = gql`
  mutation DeleteComment($id: ID!) {
    deleteComment(id: $id)
  }
`;

const BATCH_DELETE = gql`
  mutation BatchDeleteComments($ids: [ID!]!) {
    batchDeleteComments(ids: $ids)
  }
`;

// 状态管理
const comments = ref<Comment[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const filters = ref({
  status: '',
  sortBy: 'newest',
  search: '',
});

const selectedComments = ref<string[]>([]);
const selectedComment = ref<Comment | null>(null);

// 统计数据
const stats = computed(() => ({
  total: comments.value.length,
  pending: comments.value.filter(c => c.status === 'PENDING').length,
  approved: comments.value.filter(c => c.status === 'APPROVED').length,
  rejected: comments.value.filter(c => c.status === 'REJECTED').length,
}));

// 过滤后的评论
const filteredComments = computed(() => {
  let result = [...comments.value];

  // 状态过滤
  if (filters.value.status) {
    const statusUpper = filters.value.status.toUpperCase();
    result = result.filter(c => c.status === statusUpper || c.status === filters.value.status);
  }

  // 搜索过滤
  if (filters.value.search) {
    const search = filters.value.search.toLowerCase();
    result = result.filter(c =>
      c.content.toLowerCase().includes(search) ||
      c.author.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search)
    );
  }

  // 排序
  result.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return filters.value.sortBy === 'newest' ? dateB - dateA : dateA - dateB;
  });

  return result;
});

// 是否全选
const isAllSelected = computed(() => {
  return filteredComments.value.length > 0 &&
    selectedComments.value.length === filteredComments.value.length;
});

// 切换全选
const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedComments.value = [];
  } else {
    selectedComments.value = filteredComments.value.map(c => c.id);
  }
};

// 切换选择
const toggleSelect = (id: string) => {
  const index = selectedComments.value.indexOf(id);
  if (index > -1) {
    selectedComments.value.splice(index, 1);
  } else {
    selectedComments.value.push(id);
  }
};

// 查看评论
const viewComment = (comment: Comment) => {
  selectedComment.value = comment;
};

// 加载评论数据
const loadComments = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: ALL_COMMENTS_QUERY,
      variables: { status: null },
      fetchPolicy: 'network-only',
    });

    if (result.data?.allComments) {
      // 转换数据格式
      comments.value = result.data.allComments.map((c: any) => ({
        id: c.id,
        author: c.authorId.substring(0, 8),
        email: `${c.authorId.substring(0, 8)}@example.com`,
        content: c.content,
        postTitle: c.postId.substring(0, 8),
        status: c.status,
        createdAt: c.createdAt,
      }));
    }
  } catch (err: any) {
    error.value = err.message || '加载评论失败';
    console.error('Load comments error:', err);
    comments.value = [];
  } finally {
    loading.value = false;
  }
};

// 批准评论
const approveComment = async (id: string) => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: UPDATE_COMMENT_STATUS,
      variables: {
        input: { id, status: 'APPROVED' },
      },
    });

    await loadComments();
    alert('评论已批准');
  } catch (err: any) {
    alert('操作失败: ' + err.message);
  }
};

// 拒绝评论
const rejectComment = async (id: string) => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: UPDATE_COMMENT_STATUS,
      variables: {
        input: { id, status: 'REJECTED' },
      },
    });

    await loadComments();
    alert('评论已拒绝');
  } catch (err: any) {
    alert('操作失败: ' + err.message);
  }
};

// 删除评论
const deleteComment = async (id: string) => {
  if (confirm('确定要删除这条评论吗？')) {
    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;

      if (!apolloClient) {
        throw new Error('Apollo 客户端未初始化');
      }

      await apolloClient.mutate({
        mutation: DELETE_COMMENT,
        variables: { id },
      });

      await loadComments();
      alert('评论已删除');
    } catch (err: any) {
      alert('删除失败: ' + err.message);
    }
  }
};

// 批量批准
const batchApprove = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: BATCH_UPDATE_STATUS,
      variables: {
        ids: selectedComments.value,
        status: 'APPROVED',
      },
    });

    selectedComments.value = [];
    await loadComments();
    alert('批量批准成功');
  } catch (err: any) {
    alert('操作失败: ' + err.message);
  }
};

// 批量拒绝
const batchReject = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: BATCH_UPDATE_STATUS,
      variables: {
        ids: selectedComments.value,
        status: 'REJECTED',
      },
    });

    selectedComments.value = [];
    await loadComments();
    alert('批量拒绝成功');
  } catch (err: any) {
    alert('操作失败: ' + err.message);
  }
};

// 批量删除
const batchDelete = async () => {
  if (confirm(`确定要删除选中的 ${selectedComments.value.length} 条评论吗？`)) {
    try {
      const { $apollo } = useNuxtApp();
      const apolloClient = ($apollo as any)?.defaultClient;

      if (!apolloClient) {
        throw new Error('Apollo 客户端未初始化');
      }

      await apolloClient.mutate({
        mutation: BATCH_DELETE,
        variables: { ids: selectedComments.value },
      });

      selectedComments.value = [];
      await loadComments();
      alert('批量删除成功');
    } catch (err: any) {
      alert('删除失败: ' + err.message);
    }
  }
};

// 获取状态文本
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    PENDING: '待审核',
    APPROVED: '已批准',
    REJECTED: '已拒绝',
    SPAM: '垃圾评论',
  };
  return map[status] || status;
};

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN');
};

// 页面挂载时加载数据
onMounted(() => {
  loadComments();
});
</script>
