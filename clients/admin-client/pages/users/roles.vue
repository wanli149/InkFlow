<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">角色权限管理</h1>
      <p class="mt-2 text-sm text-gray-700">管理用户角色和权限分配</p>
    </div>

    <!-- 角色列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div
        v-for="role in roles"
        :key="role.id"
        class="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
        @click="selectRole(role)"
        :class="{ 'ring-2 ring-blue-500': selectedRole?.id === role.id }"
      >
        <div class="flex items-center justify-between mb-4">
          <div
            :class="[
              'w-12 h-12 rounded-lg flex items-center justify-center',
              role.color
            ]"
          >
            <component :is="role.icon" class="w-6 h-6 text-white" />
          </div>
          <span class="text-2xl font-bold text-gray-900">{{ role.userCount }}</span>
        </div>
        
        <h3 class="text-lg font-medium text-gray-900 mb-1">{{ role.name }}</h3>
        <p class="text-sm text-gray-500">{{ role.description }}</p>
      </div>
    </div>

    <!-- 权限详情 -->
    <div v-if="selectedRole" class="bg-white shadow rounded-lg">
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-medium text-gray-900">{{ selectedRole.name }} 权限</h2>
            <p class="text-sm text-gray-500 mt-1">{{ selectedRole.description }}</p>
          </div>
          <button
            v-if="selectedRole.id !== 'admin'"
            @click="openEditRoleModal(selectedRole)"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            编辑角色信息
          </button>
        </div>
      </div>

      <div class="p-6">
        <div class="space-y-6">
          <!-- 内容管理权限 -->
          <div>
            <h3 class="text-sm font-medium text-gray-900 mb-3">内容管理</h3>
            <div class="space-y-2">
              <PermissionItem
                v-for="perm in contentPermissions"
                :key="perm.id"
                :permission="perm"
                :enabled="hasPermission(selectedRole, perm.id)"
                :readonly="selectedRole.id === 'admin'"
                @toggle="togglePermission(selectedRole, perm.id)"
              />
            </div>
          </div>

          <!-- 用户管理权限 -->
          <div>
            <h3 class="text-sm font-medium text-gray-900 mb-3">用户管理</h3>
            <div class="space-y-2">
              <PermissionItem
                v-for="perm in userPermissions"
                :key="perm.id"
                :permission="perm"
                :enabled="hasPermission(selectedRole, perm.id)"
                :readonly="selectedRole.id === 'admin'"
                @toggle="togglePermission(selectedRole, perm.id)"
              />
            </div>
          </div>

          <!-- 系统设置权限 -->
          <div>
            <h3 class="text-sm font-medium text-gray-900 mb-3">系统设置</h3>
            <div class="space-y-2">
              <PermissionItem
                v-for="perm in systemPermissions"
                :key="perm.id"
                :permission="perm"
                :enabled="hasPermission(selectedRole, perm.id)"
                :readonly="selectedRole.id === 'admin'"
                @toggle="togglePermission(selectedRole, perm.id)"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="px-6 py-4 bg-gray-50 flex justify-end rounded-b-lg">
        <button
          @click="savePermissions"
          :disabled="saving"
          class="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {{ saving ? '保存中...' : '保存权限' }}
        </button>
      </div>
    </div>

    <!-- 用户角色分配 -->
    <div class="mt-8 bg-white shadow rounded-lg">
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-lg font-medium text-gray-900">用户角色分配</h2>
        <p class="text-sm text-gray-500 mt-1">批量修改用户角色</p>
      </div>

      <div class="p-6">
        <div class="flex gap-4 mb-4">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索用户..."
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            v-model="filterRole"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">所有角色</option>
            <option v-for="role in roles" :key="role.id" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">用户</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">邮箱</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">当前角色</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-900">{{ user.username }}</td>
                <td class="px-4 py-3 text-sm text-gray-500">{{ user.email }}</td>
                <td class="px-4 py-3">
                  <span
                    :class="[
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                      getRoleBadgeClass(user.role)
                    ]"
                  >
                    {{ getRoleName(user.role) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <select
                    :value="user.role"
                    @change="changeUserRole(user, ($event.target as HTMLSelectElement).value)"
                    class="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option v-for="role in roles" :key="role.id" :value="role.id">
                      {{ role.name }}
                    </option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 成功提示 -->
    <div
      v-if="showSuccess"
      class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      {{ successMessage }}
    </div>

    <!-- 编辑角色信息模态框 -->
    <div
      v-if="showEditRoleModal"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click.self="closeEditRoleModal"
    >
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
        
        <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div class="mb-4">
            <h3 class="text-lg font-medium text-gray-900">编辑角色信息</h3>
            <p class="text-sm text-gray-500 mt-1">自定义角色的显示名称和描述</p>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                角色名称
              </label>
              <input
                v-model="editingRoleForm.name"
                type="text"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="例如：组长、游客"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                角色描述
              </label>
              <textarea
                v-model="editingRoleForm.description"
                rows="3"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="描述这个角色的职责和权限范围"
              ></textarea>
            </div>
          </div>

          <div class="mt-6 flex justify-end space-x-3">
            <button
              @click="closeEditRoleModal"
              type="button"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              取消
            </button>
            <button
              @click="saveRoleInfo"
              :disabled="savingRoleInfo"
              type="button"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ savingRoleInfo ? '保存中...' : '保存' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ShieldCheckIcon,
  PencilSquareIcon,
  UserIcon,
  EyeIcon,
} from '@heroicons/vue/24/outline';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

// 角色定义
const roles = ref([
  {
    id: 'admin',
    name: '管理员',
    description: '拥有所有权限',
    icon: ShieldCheckIcon,
    color: 'bg-red-500',
    userCount: 2,
    permissions: ['*'], // 所有权限
  },
  {
    id: 'editor',
    name: '编辑',
    description: '可以管理内容',
    icon: PencilSquareIcon,
    color: 'bg-blue-500',
    userCount: 5,
    permissions: [
      'content.create',
      'content.edit',
      'content.delete',
      'content.publish',
      'media.upload',
      'media.delete',
    ],
  },
  {
    id: 'user',
    name: '用户',
    description: '普通用户',
    icon: UserIcon,
    color: 'bg-green-500',
    userCount: 128,
    permissions: [
      'content.create',
      'content.edit.own',
      'media.upload',
    ],
  },
  {
    id: 'guest',
    name: '访客',
    description: '只读权限',
    icon: EyeIcon,
    color: 'bg-gray-500',
    userCount: 0,
    permissions: [
      'content.view',
    ],
  },
]);

// 权限定义
const contentPermissions = [
  { id: 'content.view', name: '查看内容', description: '可以查看所有内容' },
  { id: 'content.create', name: '创建内容', description: '可以创建新内容' },
  { id: 'content.edit', name: '编辑所有内容', description: '可以编辑任何人的内容' },
  { id: 'content.edit.own', name: '编辑自己的内容', description: '只能编辑自己创建的内容' },
  { id: 'content.delete', name: '删除内容', description: '可以删除内容' },
  { id: 'content.publish', name: '发布内容', description: '可以发布和取消发布内容' },
];

const userPermissions = [
  { id: 'user.view', name: '查看用户', description: '可以查看用户列表' },
  { id: 'user.create', name: '创建用户', description: '可以创建新用户' },
  { id: 'user.edit', name: '编辑用户', description: '可以编辑用户信息' },
  { id: 'user.delete', name: '删除用户', description: '可以删除用户' },
  { id: 'user.role', name: '分配角色', description: '可以修改用户角色' },
];

const systemPermissions = [
  { id: 'system.settings', name: '系统设置', description: '可以修改系统设置' },
  { id: 'system.theme', name: '主题配置', description: '可以配置主题' },
  { id: 'system.payment', name: '支付配置', description: '可以配置支付网关' },
  { id: 'system.logs', name: '查看日志', description: '可以查看系统日志' },
];

// 模拟用户数据
const users = ref([
  { id: '1', username: 'admin', email: 'admin@example.com', role: 'admin' },
  { id: '2', username: 'editor1', email: 'editor1@example.com', role: 'editor' },
  { id: '3', username: 'user1', email: 'user1@example.com', role: 'user' },
  { id: '4', username: 'user2', email: 'user2@example.com', role: 'user' },
]);

// UI 状态
const selectedRole = ref(roles.value[0]);
const searchQuery = ref('');
const filterRole = ref('');
const saving = ref(false);
const showSuccess = ref(false);
const successMessage = ref('');

// 选择角色
const selectRole = (role: typeof roles.value[0]) => {
  selectedRole.value = role;
};

// 检查权限
const hasPermission = (role: typeof roles.value[0], permissionId: string) => {
  return role.permissions.includes('*') || role.permissions.includes(permissionId);
};

// 切换权限
const togglePermission = (role: typeof roles.value[0], permissionId: string) => {
  if (role.id === 'admin') return; // 管理员权限不可修改
  
  const index = role.permissions.indexOf(permissionId);
  if (index > -1) {
    role.permissions.splice(index, 1);
  } else {
    role.permissions.push(permissionId);
  }
};

// 保存权限
const savePermissions = async () => {
  saving.value = true;
  try {
    // TODO: 保存到后端
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    successMessage.value = '权限保存成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error) {
    alert('保存失败，请重试');
  } finally {
    saving.value = false;
  }
};

// 修改用户角色
const changeUserRole = async (user: typeof users.value[0], newRole: string) => {
  if (!confirm(`确定要将 ${user.username} 的角色改为 ${getRoleName(newRole)} 吗？`)) {
    return;
  }
  
  try {
    // TODO: 调用后端 API
    user.role = newRole;
    
    successMessage.value = '角色修改成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 2000);
  } catch (error) {
    alert('修改失败，请重试');
  }
};

// 获取角色名称
const getRoleName = (roleId: string) => {
  return roles.value.find(r => r.id === roleId)?.name || roleId;
};

// 获取角色徽章样式
const getRoleBadgeClass = (roleId: string) => {
  const classes: Record<string, string> = {
    admin: 'bg-red-100 text-red-800',
    editor: 'bg-blue-100 text-blue-800',
    user: 'bg-green-100 text-green-800',
    guest: 'bg-gray-100 text-gray-800',
  };
  return classes[roleId] || 'bg-gray-100 text-gray-800';
};

// 过滤用户
const filteredUsers = computed(() => {
  return users.value.filter(user => {
    const matchesSearch = !searchQuery.value || 
      user.username.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.value.toLowerCase());
    
    const matchesRole = !filterRole.value || user.role === filterRole.value;
    
    return matchesSearch && matchesRole;
  });
});

// 编辑角色信息
const showEditRoleModal = ref(false);
const editingRoleForm = ref({
  id: '',
  name: '',
  description: '',
});
const savingRoleInfo = ref(false);

const openEditRoleModal = (role: typeof roles.value[0]) => {
  editingRoleForm.value = {
    id: role.id,
    name: role.name,
    description: role.description,
  };
  showEditRoleModal.value = true;
};

const closeEditRoleModal = () => {
  showEditRoleModal.value = false;
  editingRoleForm.value = {
    id: '',
    name: '',
    description: '',
  };
};

const saveRoleInfo = async () => {
  savingRoleInfo.value = true;
  try {
    // 找到对应的角色并更新
    const roleIndex = roles.value.findIndex(r => r.id === editingRoleForm.value.id);
    if (roleIndex !== -1) {
      roles.value[roleIndex].name = editingRoleForm.value.name;
      roles.value[roleIndex].description = editingRoleForm.value.description;
      
      // TODO: 调用后端 API 保存角色信息
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 如果当前选中的是这个角色，也更新 selectedRole
      if (selectedRole.value?.id === editingRoleForm.value.id) {
        selectedRole.value.name = editingRoleForm.value.name;
        selectedRole.value.description = editingRoleForm.value.description;
      }
      
      closeEditRoleModal();
      alert('角色信息保存成功');
    }
  } catch (error) {
    alert('保存失败，请重试');
  } finally {
    savingRoleInfo.value = false;
  }
};
</script>
