<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">邮件服务配置</h1>
      <p class="mt-2 text-sm text-gray-700">配置 SMTP 服务器和邮件模板</p>
    </div>

    <!-- 连接状态 -->
    <div v-if="connectionStatus" class="mb-6">
      <div
        :class="[
          'rounded-lg p-4 flex items-start gap-3',
          connectionStatus.connected ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        ]"
      >
        <svg
          :class="['w-5 h-5 mt-0.5', connectionStatus.connected ? 'text-green-600' : 'text-red-600']"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            v-if="connectionStatus.connected"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
          <path
            v-else
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <h3 :class="['text-sm font-medium', connectionStatus.connected ? 'text-green-800' : 'text-red-800']">
            {{ connectionStatus.connected ? 'SMTP 连接成功' : 'SMTP 连接失败' }}
          </h3>
          <p :class="['text-sm mt-1', connectionStatus.connected ? 'text-green-700' : 'text-red-700']">
            {{ connectionStatus.message }}
          </p>
        </div>
      </div>
    </div>

    <!-- 配置表单 -->
    <div class="space-y-6">
      <!-- SMTP 配置 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">SMTP 服务器配置</h2>
        
        <div class="space-y-4">
          <!-- 服务器地址 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              SMTP 服务器 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.smtp.host"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="smtp.gmail.com"
            />
          </div>

          <!-- 端口 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              端口 <span class="text-red-500">*</span>
            </label>
            <input
              v-model.number="config.smtp.port"
              type="number"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="587"
            />
            <p class="mt-1 text-xs text-gray-500">
              常用端口: 25 (不加密), 587 (TLS), 465 (SSL)
            </p>
          </div>

          <!-- 安全连接 -->
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-medium text-gray-900">使用 SSL/TLS</h3>
              <p class="text-xs text-gray-500">启用加密连接</p>
            </div>
            <button
              @click="config.smtp.secure = !config.smtp.secure"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.smtp.secure ? 'bg-blue-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.smtp.secure ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>

          <!-- 用户名 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              用户名 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.smtp.auth.user"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="your-email@example.com"
            />
          </div>

          <!-- 密码 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              密码 <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <input
                v-model="config.smtp.auth.pass"
                :type="showPassword ? 'text' : 'password'"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="••••••••"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg v-if="!showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 发件人信息 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">发件人信息</h2>
        
        <div class="space-y-4">
          <!-- 发件人名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              发件人名称 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.from.name"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="墨流 InkFlow"
            />
          </div>

          <!-- 发件人邮箱 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              发件人邮箱 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.from.email"
              type="email"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="noreply@yourdomain.com"
            />
          </div>
        </div>
      </div>

      <!-- 邮件模板 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">邮件模板</h2>
        
        <div class="space-y-4">
          <!-- 邮箱验证模板 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              邮箱验证模板
            </label>
            <select
              v-model="config.templates.verification"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="default">默认模板</option>
              <option value="modern">现代风格</option>
              <option value="minimal">简约风格</option>
            </select>
          </div>

          <!-- 密码重置模板 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              密码重置模板
            </label>
            <select
              v-model="config.templates.passwordReset"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="default">默认模板</option>
              <option value="modern">现代风格</option>
              <option value="minimal">简约风格</option>
            </select>
          </div>

          <!-- 欢迎邮件模板 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              欢迎邮件模板
            </label>
            <select
              v-model="config.templates.welcome"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="default">默认模板</option>
              <option value="modern">现代风格</option>
              <option value="minimal">简约风格</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 发送统计 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">发送统计</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-blue-50 rounded-lg p-4">
            <div class="text-sm text-blue-600 font-medium">今日发送</div>
            <div class="text-2xl font-bold text-blue-900 mt-1">{{ stats.todaySent }}</div>
          </div>
          
          <div class="bg-green-50 rounded-lg p-4">
            <div class="text-sm text-green-600 font-medium">本月发送</div>
            <div class="text-2xl font-bold text-green-900 mt-1">{{ stats.monthSent }}</div>
          </div>
          
          <div class="bg-red-50 rounded-lg p-4">
            <div class="text-sm text-red-600 font-medium">发送失败</div>
            <div class="text-2xl font-bold text-red-900 mt-1">{{ stats.failed }}</div>
            <div class="text-xs text-red-600 mt-1">本月</div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="bg-white shadow rounded-lg px-6 py-4 flex items-center justify-between">
        <button
          @click="sendTestEmail"
          :disabled="saving || testing"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {{ testing ? '发送中...' : '发送测试邮件' }}
        </button>
        
        <div class="flex gap-3">
          <button
            @click="resetConfig"
            :disabled="saving"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            重置
          </button>
          <button
            @click="saveConfig"
            :disabled="saving || !isConfigValid"
            class="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ saving ? '保存中...' : '保存配置' }}
          </button>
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
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

// 配置数据
const config = ref({
  smtp: {
    host: '',
    port: 587,
    secure: true,
    auth: {
      user: '',
      pass: '',
    },
  },
  from: {
    name: '',
    email: '',
  },
  templates: {
    verification: 'default',
    passwordReset: 'default',
    welcome: 'default',
  },
});

// 统计数据
const stats = ref({
  todaySent: 0,
  monthSent: 0,
  failed: 0,
});

// 连接状态
const connectionStatus = ref<{
  connected: boolean;
  message: string;
} | null>(null);

// UI 状态
const showPassword = ref(false);
const saving = ref(false);
const testing = ref(false);
const showSuccess = ref(false);
const successMessage = ref('');

// 验证配置
const isConfigValid = computed(() => {
  return config.value.smtp.host && 
         config.value.smtp.port && 
         config.value.smtp.auth.user && 
         config.value.smtp.auth.pass &&
         config.value.from.name &&
         config.value.from.email;
});

// 发送测试邮件
const sendTestEmail = async () => {
  if (!isConfigValid.value) {
    alert('请先完成配置');
    return;
  }
  
  const email = prompt('请输入接收测试邮件的地址:');
  if (!email) return;
  
  testing.value = true;
  try {
    // TODO: 调用后端 API
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    successMessage.value = '测试邮件发送成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error) {
    alert('发送失败，请检查配置');
  } finally {
    testing.value = false;
  }
};

// 加载配置
const loadConfig = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (apolloClient) {
      const { data } = await apolloClient.query({
        query: gql`
          query GetEmailSettings {
            emailSettings {
              id
              key
              settings
            }
          }
        `,
        fetchPolicy: 'network-only',
      });

      if (data?.emailSettings?.settings) {
        Object.assign(config.value, data.emailSettings.settings);
        console.log('Email settings loaded from backend:', data.emailSettings.settings);
      }
    }
  } catch (error) {
    console.error('Failed to load email config from backend:', error);
    // 降级到 localStorage
    const saved = localStorage.getItem('email_config');
    if (saved) {
      config.value = JSON.parse(saved);
    }
  }
};

// 保存配置
const saveConfig = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: gql`
        mutation SaveEmailSettings($input: SaveSiteSettingsInput!) {
          saveEmailSettings(input: $input) {
            id
            key
            settings
          }
        }
      `,
      variables: {
        input: {
          settings: config.value,
        },
      },
    });
    
    // 同时保存到 localStorage 作为缓存
    localStorage.setItem('email_config', JSON.stringify(config.value));
    
    successMessage.value = '配置保存成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error: any) {
    console.error('Failed to save email config:', error);
    alert('保存失败: ' + (error.message || '请重试'));
  } finally {
    saving.value = false;
  }
};

// 重置配置
const resetConfig = () => {
  if (confirm('确定要重置配置吗？')) {
    config.value = {
      smtp: {
        host: '',
        port: 587,
        secure: true,
        auth: {
          user: '',
          pass: '',
        },
      },
      from: {
        name: '',
        email: '',
      },
      templates: {
        verification: 'default',
        passwordReset: 'default',
        welcome: 'default',
      },
    };
  }
};

onMounted(() => {
  loadConfig();
});
</script>
