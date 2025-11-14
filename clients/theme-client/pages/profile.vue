<template>
  <div class="profile-page">
    <div v-if="!isAuthenticated" class="auth-required">
      <p>请先登录</p>
      <NuxtLink to="/login" class="login-link">前往登录</NuxtLink>
    </div>

    <div v-else class="profile-container">
      <h1 class="page-title">个人资料</h1>

      <!-- 个人信息卡片 -->
      <div class="profile-card">
        <div class="card-header">
          <h2>基本信息</h2>
          <button
            v-if="!editingProfile"
            @click="startEditProfile"
            class="edit-button"
          >
            编辑
          </button>
        </div>

        <div v-if="!editingProfile" class="profile-view">
          <div class="profile-avatar">
            <img
              v-if="user?.avatar"
              :src="user.avatar"
              :alt="user.displayName"
            />
            <div v-else class="avatar-placeholder">
              {{ user?.displayName?.charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="profile-info">
            <div class="info-item">
              <label>用户名</label>
              <p>{{ user?.username }}</p>
            </div>
            <div class="info-item">
              <label>显示名称</label>
              <p>{{ user?.displayName }}</p>
            </div>
            <div class="info-item">
              <label>邮箱</label>
              <p>{{ user?.email }}</p>
            </div>
            <div class="info-item">
              <label>个人简介</label>
              <p>{{ user?.bio || '暂无简介' }}</p>
            </div>
          </div>
        </div>

        <form v-else @submit.prevent="handleUpdateProfile" class="profile-form">
          <div class="form-group">
            <label>显示名称</label>
            <input
              v-model="profileForm.displayName"
              type="text"
              required
            />
          </div>
          <div class="form-group">
            <label>个人简介</label>
            <textarea
              v-model="profileForm.bio"
              rows="4"
              placeholder="介绍一下自己..."
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="button" @click="cancelEditProfile" class="cancel-button">
              取消
            </button>
            <button type="submit" :disabled="updating" class="submit-button">
              {{ updating ? '保存中...' : '保存' }}
            </button>
          </div>
          <p v-if="updateError" class="error-message">{{ updateError }}</p>
        </form>
      </div>

      <!-- 修改密码卡片 -->
      <div class="profile-card">
        <div class="card-header">
          <h2>修改密码</h2>
        </div>

        <form @submit.prevent="handleChangePassword" class="password-form">
          <div class="form-group">
            <label>当前密码</label>
            <input
              v-model="passwordForm.currentPassword"
              type="password"
              required
            />
          </div>
          <div class="form-group">
            <label>新密码</label>
            <input
              v-model="passwordForm.newPassword"
              type="password"
              required
              minlength="8"
            />
          </div>
          <div class="form-group">
            <label>确认新密码</label>
            <input
              v-model="passwordForm.confirmPassword"
              type="password"
              required
            />
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="changingPassword" class="submit-button">
              {{ changingPassword ? '修改中...' : '修改密码' }}
            </button>
          </div>
          <p v-if="passwordError" class="error-message">{{ passwordError }}</p>
          <p v-if="passwordSuccess" class="success-message">{{ passwordSuccess }}</p>
        </form>
      </div>

      <!-- 会员信息卡片 -->
      <div v-if="user?.membership" class="profile-card">
        <div class="card-header">
          <h2>会员信息</h2>
        </div>
        <div class="membership-info">
          <div class="info-item">
            <label>会员等级</label>
            <p class="membership-tier">{{ user.membershipTier?.name || '免费会员' }}</p>
          </div>
          <NuxtLink to="/subscribe" class="upgrade-button">
            升级会员
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useMutation } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuthStore } from '~/stores/auth';

const authStore = useAuthStore();
const isAuthenticated = computed(() => authStore.isAuthenticated);
const user = computed(() => authStore.user);

// 编辑状态
const editingProfile = ref(false);
const updating = ref(false);
const updateError = ref('');

// 表单数据
const profileForm = ref({
  displayName: '',
  bio: '',
});

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const changingPassword = ref(false);
const passwordError = ref('');
const passwordSuccess = ref('');

// GraphQL Mutations
const UPDATE_PROFILE_MUTATION = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      displayName
      bio
    }
  }
`;

const CHANGE_PASSWORD_MUTATION = gql`
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input)
  }
`;

const { mutate: updateProfile } = useMutation(UPDATE_PROFILE_MUTATION);
const { mutate: changePassword } = useMutation(CHANGE_PASSWORD_MUTATION);

// 开始编辑
const startEditProfile = () => {
  profileForm.value = {
    displayName: user.value?.displayName || '',
    bio: user.value?.bio || '',
  };
  editingProfile.value = true;
};

// 取消编辑
const cancelEditProfile = () => {
  editingProfile.value = false;
  updateError.value = '';
};

// 更新资料
const handleUpdateProfile = async () => {
  updating.value = true;
  updateError.value = '';

  try {
    await updateProfile({
      input: profileForm.value,
    });

    // 更新本地状态
    authStore.updateUser({
      ...user.value,
      ...profileForm.value,
    });

    editingProfile.value = false;
  } catch (error: any) {
    updateError.value = error.message || '更新失败，请重试';
  } finally {
    updating.value = false;
  }
};

// 修改密码
const handleChangePassword = async () => {
  passwordError.value = '';
  passwordSuccess.value = '';

  // 验证密码
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = '两次输入的密码不一致';
    return;
  }

  if (passwordForm.value.newPassword.length < 8) {
    passwordError.value = '密码长度至少为 8 位';
    return;
  }

  changingPassword.value = true;

  try {
    await changePassword({
      input: {
        currentPassword: passwordForm.value.currentPassword,
        newPassword: passwordForm.value.newPassword,
      },
    });

    passwordSuccess.value = '密码修改成功';
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };
  } catch (error: any) {
    passwordError.value = error.message || '修改失败，请检查当前密码是否正确';
  } finally {
    changingPassword.value = false;
  }
};

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

definePageMeta({
  title: '个人资料',
  middleware: 'auth', // 需要登录
});
</script>

<style scoped lang="scss">
.profile-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.auth-required {
  text-align: center;
  padding: 4rem 2rem;

  p {
    color: #666;
    margin-bottom: 1rem;
  }

  .login-link {
    display: inline-block;
    padding: 0.75rem 2rem;
    background: var(--accent-color, #3A5F5B);
    color: white;
    text-decoration: none;
    border-radius: 8px;
    transition: all 0.2s;

    &:hover {
      background: var(--accent-color-dark, #2d4a47);
    }
  }
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 2rem;
}

.profile-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #eee;

  h2 {
    font-size: 1.25rem;
    font-weight: 600;
  }
}

.edit-button {
  padding: 0.5rem 1rem;
  background: transparent;
  color: var(--accent-color, #3A5F5B);
  border: 1px solid var(--accent-color, #3A5F5B);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--accent-color, #3A5F5B);
    color: white;
  }
}

.profile-view {
  display: flex;
  gap: 2rem;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: center;
  }
}

.profile-avatar {
  flex-shrink: 0;

  img,
  .avatar-placeholder {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
  }

  .avatar-placeholder {
    background: var(--accent-color, #3A5F5B);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    font-weight: 600;
  }
}

.profile-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  label {
    display: block;
    font-size: 0.75rem;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.25rem;
  }

  p {
    font-size: 1rem;
    color: #374151;
    margin: 0;
  }
}

.membership-tier {
  color: var(--accent-color, #3A5F5B);
  font-weight: 600;
}

.profile-form,
.password-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
  }

  input,
  textarea {
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    font-size: 1rem;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s;

    &:focus {
      border-color: var(--accent-color, #3A5F5B);
    }
  }

  textarea {
    resize: vertical;
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.cancel-button,
.submit-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.cancel-button {
  background: #f3f4f6;
  color: #6b7280;

  &:hover:not(:disabled) {
    background: #e5e7eb;
  }
}

.submit-button {
  background: var(--accent-color, #3A5F5B);
  color: white;

  &:hover:not(:disabled) {
    background: var(--accent-color-dark, #2d4a47);
  }
}

.error-message {
  color: #dc2626;
  font-size: 0.875rem;
  margin: 0.5rem 0 0;
}

.success-message {
  color: #16a34a;
  font-size: 0.875rem;
  margin: 0.5rem 0 0;
}

.membership-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.upgrade-button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: var(--accent-color, #3A5F5B);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  text-align: center;
  transition: all 0.2s;
  margin-top: 0.5rem;

  &:hover {
    background: var(--accent-color-dark, #2d4a47);
  }
}
</style>
