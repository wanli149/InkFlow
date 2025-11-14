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

    <div class="md:grid md:grid-cols-3 md:gap-6">
      <div class="md:col-span-1">
        <div class="px-4 sm:px-0">
          <h3 class="text-lg font-medium leading-6 text-gray-900">添加新用户</h3>
          <p class="mt-1 text-sm text-gray-600">
            创建一个新的系统用户账号
          </p>
        </div>
      </div>

      <div class="mt-5 md:mt-0 md:col-span-2">
        <form @submit.prevent="handleSubmit">
          <div class="shadow sm:rounded-md sm:overflow-hidden">
            <div class="px-4 py-5 bg-white space-y-6 sm:p-6">
              <!-- 错误提示 -->
              <div v-if="submitError" class="rounded-md bg-red-50 p-4">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <XCircleIcon class="h-5 w-5 text-red-400" />
                  </div>
                  <div class="ml-3">
                    <h3 class="text-sm font-medium text-red-800">{{ submitError }}</h3>
                  </div>
                </div>
              </div>

              <!-- 用户名 -->
              <div>
                <label for="username" class="block text-sm font-medium text-gray-700">
                  用户名 <span class="text-red-500">*</span>
                </label>
                <input
                  id="username"
                  v-model="form.username"
                  type="text"
                  required
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="请输入用户名"
                />
              </div>

              <!-- 邮箱 -->
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">
                  邮箱地址 <span class="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="user@example.com"
                />
              </div>

              <!-- 密码 -->
              <div>
                <label for="password" class="block text-sm font-medium text-gray-700">
                  密码 <span class="text-red-500">*</span>
                </label>
                <input
                  id="password"
                  v-model="form.password"
                  type="password"
                  required
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="至少 6 位字符"
                />
                <p class="mt-1 text-sm text-gray-500">密码长度至少为 6 位</p>
              </div>

              <!-- 确认密码 -->
              <div>
                <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
                  确认密码 <span class="text-red-500">*</span>
                </label>
                <input
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  type="password"
                  required
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="再次输入密码"
                />
              </div>

              <!-- 角色 -->
              <div>
                <label for="role" class="block text-sm font-medium text-gray-700">
                  用户角色 <span class="text-red-500">*</span>
                </label>
                <select
                  id="role"
                  v-model="form.role"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option value="USER">普通用户</option>
                  <option value="EDITOR">编辑</option>
                  <option value="ADMIN">管理员</option>
                  <option v-if="isSuperAdmin" value="SUPER_ADMIN">超级管理员</option>
                </select>
                <p class="mt-2 text-sm text-gray-500">
                  选择用户的系统角色和权限级别
                </p>
              </div>

              <!-- 会员等级 -->
              <div>
                <label for="membershipTier" class="block text-sm font-medium text-gray-700">
                  会员等级
                </label>
                <select
                  id="membershipTier"
                  v-model="form.membershipTierId"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option :value="null">无会员等级</option>
                  <option v-for="tier in membershipTiers" :key="tier.id" :value="tier.id">
                    {{ tier.name }} (Level {{ tier.level }})
                  </option>
                </select>
                <p class="mt-2 text-sm text-gray-500">
                  可选：为用户分配会员等级
                </p>
              </div>
            </div>

            <div class="px-4 py-3 bg-gray-50 text-right sm:px-6 space-x-3">
              <button
                type="button"
                @click="$router.back()"
                class="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                :disabled="submitting"
                class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {{ submitting ? '创建中...' : '创建用户' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, XCircleIcon } from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const router = useRouter();
const { isSuperAdmin } = useAuth();

// 表单数据
const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'USER',
  membershipTierId: null as string | null,
});

const submitting = ref(false);
const submitError = ref('');

// GraphQL 查询
const GET_MEMBERSHIP_TIERS = gql`
  query GetMembershipTiers {
    membershipTiers {
      id
      name
      level
    }
  }
`;

// 状态管理
const membershipTiers = ref<any[]>([]);
const loading = ref(true);

// 加载会员等级列表
const loadMembershipTiers = async () => {
  loading.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const result = await apolloClient.query({
      query: GET_MEMBERSHIP_TIERS,
      fetchPolicy: 'network-only',
    });

    if (result.data?.membershipTiers) {
      membershipTiers.value = result.data.membershipTiers;
    }
  } catch (err: any) {
    console.error('Load membership tiers error:', err);
    membershipTiers.value = [];
  } finally {
    loading.value = false;
  }
};

// 提交表单
const handleSubmit = async () => {
  submitError.value = '';

  // 验证密码
  if (form.value.password !== form.value.confirmPassword) {
    submitError.value = '两次输入的密码不一致';
    return;
  }

  if (form.value.password.length < 6) {
    submitError.value = '密码长度至少为 6 位';
    return;
  }

  submitting.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    const input: any = {
      username: form.value.username,
      email: form.value.email,
      password: form.value.password,
      role: form.value.role,
    };

    if (form.value.membershipTierId) {
      input.membershipTierId = form.value.membershipTierId;
    }

    const result = await apolloClient.mutate({
      mutation: gql`
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            id
            username
            email
            role
          }
        }
      `,
      variables: { input },
    });

    // 成功后跳转到用户详情页
    if (result?.data?.createUser) {
      router.push(`/users/${result.data.createUser.id}`);
    }
  } catch (err: any) {
    submitError.value = err.message || '创建失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
};

// 页面挂载时加载数据
onMounted(() => {
  loadMembershipTiers();
});
</script>
