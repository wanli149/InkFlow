<template>
  <div>
    <!-- 返回按钮 -->
    <div class="mb-6">
      <button
        @click="$router.back()"
        class="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeftIcon class="h-4 w-4 mr-1" />
        返回
      </button>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-sm text-red-600">加载失败: {{ error }}</p>
    </div>

    <div v-else-if="user">
      <div class="md:grid md:grid-cols-3 md:gap-6">
        <div class="md:col-span-1">
          <div class="px-4 sm:px-0">
            <h3 class="text-lg font-medium leading-6 text-gray-900">编辑用户</h3>
            <p class="mt-1 text-sm text-gray-600">
              更新用户的基本信息、角色和权限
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
                    用户名
                  </label>
                  <input
                    id="username"
                    v-model="form.username"
                    type="text"
                    required
                    class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>

                <!-- 邮箱 -->
                <div>
                  <label for="email" class="block text-sm font-medium text-gray-700">
                    邮箱地址
                  </label>
                  <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    required
                    class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>

                <!-- 角色 -->
                <div>
                  <label for="role" class="block text-sm font-medium text-gray-700">
                    用户角色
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
                </div>

                <!-- 重置密码 -->
                <div class="border-t border-gray-200 pt-6">
                  <h4 class="text-sm font-medium text-gray-900 mb-4">重置密码</h4>
                  <div class="space-y-4">
                    <div>
                      <label for="newPassword" class="block text-sm font-medium text-gray-700">
                        新密码
                      </label>
                      <input
                        id="newPassword"
                        v-model="form.newPassword"
                        type="password"
                        placeholder="留空则不修改密码"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
                        确认密码
                      </label>
                      <input
                        id="confirmPassword"
                        v-model="form.confirmPassword"
                        type="password"
                        placeholder="再次输入新密码"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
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
                  {{ submitting ? '保存中...' : '保存更改' }}
                </button>
              </div>
            </div>
          </form>
        </div>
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

const route = useRoute();
const router = useRouter();
const { isSuperAdmin } = useAuth();
const userId = route.params.id as string;

// 表单数据
const form = ref({
  username: '',
  email: '',
  role: 'USER',
  membershipTierId: null as string | null,
  newPassword: '',
  confirmPassword: '',
});

const submitting = ref(false);
const submitError = ref('');
const loading = ref(true);
const error = ref<string | null>(null);
const user = ref<any>(null);
const membershipTiers = ref<any[]>([]);

// 加载用户信息和会员等级列表
const loadData = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;
    
    if (!apolloClient) {
      throw new Error('Apollo client not available');
    }

    // 并行加载用户信息和会员等级列表
    const [userResponse, tiersResponse] = await Promise.all([
      apolloClient.query({
        query: gql`
          query GetUserForEdit($id: ID!) {
            user(id: $id) {
              id
              username
              email
              role
            }
          }
        `,
        variables: { id: userId },
        fetchPolicy: 'network-only',
      }),
      apolloClient.query({
        query: gql`
          query GetMembershipTiers {
            membershipTiers {
              id
              name
              level
            }
          }
        `,
        fetchPolicy: 'cache-first',
      }),
    ]);

    user.value = userResponse.data?.user;
    membershipTiers.value = tiersResponse.data?.membershipTiers || [];

    // 填充表单
    if (user.value) {
      form.value = {
        username: user.value.username,
        email: user.value.email,
        role: user.value.role,
        membershipTierId: null, // TODO: 需要从其他地方获取会员信息
        newPassword: '',
        confirmPassword: '',
      };
    }
  } catch (err: any) {
    error.value = err.message || '加载失败';
    console.error('Load user data error:', err);
  } finally {
    loading.value = false;
  }
};

// 在组件挂载时加载数据
onMounted(() => {
  loadData();
});

// 提交表单
const handleSubmit = async () => {
  submitError.value = '';

  // 验证密码
  if (form.value.newPassword || form.value.confirmPassword) {
    if (form.value.newPassword !== form.value.confirmPassword) {
      submitError.value = '两次输入的密码不一致';
      return;
    }
    if (form.value.newPassword.length < 6) {
      submitError.value = '密码长度至少为 6 位';
      return;
    }
  }

  submitting.value = true;

  try {
    const { mutate } = useMutation(gql`
      mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
        updateUser(id: $id, input: $input) {
          id
          username
          email
          role
        }
      }
    `);

    const input: any = {
      username: form.value.username,
      email: form.value.email,
      role: form.value.role,
      membershipTierId: form.value.membershipTierId,
    };

    // 如果设置了新密码，添加到 input
    if (form.value.newPassword) {
      input.password = form.value.newPassword;
    }

    await mutate({ id: userId, input });

    // 成功后跳转回用户详情页
    router.push(`/users/${userId}`);
  } catch (err: any) {
    submitError.value = err.message || '保存失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
};
</script>
