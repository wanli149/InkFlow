<template>
  <div>
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">用户管理</h1>
        <p class="mt-2 text-sm text-gray-700">管理系统用户和权限</p>
      </div>
      <div class="mt-4 sm:mt-0">
        <NuxtLink
          to="/users/new"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          添加用户
        </NuxtLink>
      </div>
    </div>

    <ClientOnly>
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <p class="mt-2 text-sm text-gray-500">加载中...</p>
      </div>

      <div v-else-if="error" class="text-center py-12">
        <p class="text-sm text-red-600">加载失败: {{ error.message }}</p>
      </div>

      <div v-else class="bg-white shadow rounded-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">邮箱</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="user in users" :key="user.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ user.username }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-500">{{ user.email }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                {{ user.role }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ new Date(user.createdAt).toLocaleDateString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <NuxtLink :to="`/users/${user.id}`" class="text-indigo-600 hover:text-indigo-900 mr-4">
                查看
              </NuxtLink>
              <NuxtLink :to="`/users/${user.id}/edit`" class="text-indigo-600 hover:text-indigo-900">
                编辑
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const users = ref<any[]>([]);
const loading = ref(true);
const error = ref<any>(null);

const GET_USERS = gql`
  query GetUsers {
    users {
      id
      username
      email
      role
      createdAt
    }
  }
`;

const loadUsers = async () => {
  loading.value = true;
  error.value = null;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_USERS,
      fetchPolicy: 'network-only',
    });

    users.value = result.data?.users || [];
  } catch (err: any) {
    error.value = err;
    console.error('Load users error:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadUsers();
});
</script>
