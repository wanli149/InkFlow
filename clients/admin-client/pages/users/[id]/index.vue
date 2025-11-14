<template>
  <div>
    <!-- 返回按钮 -->
    <div class="mb-6">
      <button
        @click="$router.back()"
        class="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeftIcon class="h-4 w-4 mr-1" />
        返回用户列表
      </button>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-sm text-red-600">加载失败: {{ error }}</p>
    </div>

    <div v-else-if="user" class="space-y-6">
      <!-- 用户基本信息 -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="flex-shrink-0 h-16 w-16">
                <div class="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-medium">
                  {{ user.username.charAt(0).toUpperCase() }}
                </div>
              </div>
              <div class="ml-4">
                <h2 class="text-2xl font-bold text-gray-900">{{ user.username }}</h2>
                <p class="text-sm text-gray-500">{{ user.email }}</p>
              </div>
            </div>
            <div>
              <button
                @click="navigateTo(`/users/${user.id}/edit`)"
                class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <PencilIcon class="-ml-1 mr-2 h-4 w-4" />
                编辑
              </button>
            </div>
          </div>
        </div>

        <div class="px-4 py-5 sm:p-6">
          <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt class="text-sm font-medium text-gray-500">用户 ID</dt>
              <dd class="mt-1 text-sm text-gray-900 font-mono">{{ user.id }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">角色</dt>
              <dd class="mt-1">
                <span
                  :class="[
                    'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                    getRoleBadgeClass(user.role)
                  ]"
                >
                  {{ getRoleLabel(user.role) }}
                </span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">注册时间</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(user.createdAt) }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">最后更新</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(user.updatedAt) }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- 会员信息 -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">会员信息</h3>
        </div>
        <div class="px-4 py-5 sm:p-6">
          <div v-if="user.membershipTier">
            <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt class="text-sm font-medium text-gray-500">会员等级</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ user.membershipTier.name }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">等级级别</dt>
                <dd class="mt-1 text-sm text-gray-900">Level {{ user.membershipTier.level }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">价格</dt>
                <dd class="mt-1 text-sm text-gray-900">¥{{ user.membershipTier.price }}</dd>
              </div>
            </dl>
          </div>
          <div v-else class="text-sm text-gray-500">
            该用户暂无会员等级
          </div>
        </div>
      </div>

      <!-- 操作历史 -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">操作历史</h3>
        </div>
        <div class="px-4 py-5 sm:p-6">
          <p class="text-sm text-gray-500">暂无操作历史记录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, PencilIcon } from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const route = useRoute();
const userId = route.params.id as string;

const loading = ref(true);
const error = ref<string | null>(null);
const user = ref<any>(null);

// 加载用户信息
const loadUser = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;
    
    if (!apolloClient) {
      throw new Error('Apollo client not available');
    }

    const response = await apolloClient.query({
      query: gql`
        query GetUser($id: ID!) {
          user(id: $id) {
            id
            username
            email
            role
            createdAt
            updatedAt
          }
        }
      `,
      variables: { id: userId },
      fetchPolicy: 'network-only',
    });

    user.value = response.data?.user;
  } catch (err: any) {
    error.value = err.message || '加载失败';
    console.error('Load user error:', err);
  } finally {
    loading.value = false;
  }
};

// 在组件挂载时加载数据
onMounted(() => {
  loadUser();
});

// 角色标签样式
const getRoleBadgeClass = (role: string) => {
  const classes: Record<string, string> = {
    SUPER_ADMIN: 'bg-purple-100 text-purple-800',
    ADMIN: 'bg-blue-100 text-blue-800',
    EDITOR: 'bg-green-100 text-green-800',
    USER: 'bg-gray-100 text-gray-800',
  };
  return classes[role] || 'bg-gray-100 text-gray-800';
};

// 角色标签文本
const getRoleLabel = (role: string) => {
  const labels: Record<string, string> = {
    SUPER_ADMIN: '超级管理员',
    ADMIN: '管理员',
    EDITOR: '编辑',
    USER: '普通用户',
  };
  return labels[role] || role;
};

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>
