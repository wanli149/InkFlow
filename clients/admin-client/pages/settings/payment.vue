<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">支付配置</h1>
      <p class="mt-2 text-sm text-gray-700">配置微信支付和支付宝支付网关</p>
    </div>

    <!-- 测试模式提示 -->
    <div v-if="config.testMode" class="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
          <h3 class="text-sm font-medium text-yellow-800">测试模式已启用</h3>
          <p class="text-sm text-yellow-700 mt-1">当前处于测试模式，不会产生真实交易</p>
        </div>
      </div>
    </div>

    <!-- 配置表单 -->
    <div class="space-y-6">
      <!-- 微信支付配置 -->
      <div class="bg-white shadow rounded-lg">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 2.932-6.446 2.774-1.474 6.273-1.022 8.576 1.09C21.91 5.71 15.96 2.188 8.691 2.188z"/>
                </svg>
              </div>
              <div>
                <h2 class="text-lg font-medium text-gray-900">微信支付</h2>
                <p class="text-sm text-gray-500">WeChat Pay</p>
              </div>
            </div>
            <button
              @click="config.wechat.enabled = !config.wechat.enabled"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.wechat.enabled ? 'bg-green-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.wechat.enabled ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>
        </div>

        <div v-if="config.wechat.enabled" class="p-6 space-y-4">
          <!-- App ID -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              App ID <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.wechat.appId"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="wx..."
            />
          </div>

          <!-- App Secret -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              App Secret <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.wechat.appSecret"
              :type="showWechatSecret ? 'text' : 'password'"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <!-- 商户号 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              商户号 (Mch ID) <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.wechat.mchId"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="1234567890"
            />
          </div>

          <!-- API Key -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              API Key <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.wechat.apiKey"
              :type="showWechatApiKey ? 'text' : 'password'"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <!-- 回调 URL -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              支付回调 URL
            </label>
            <input
              v-model="config.wechat.notifyUrl"
              type="url"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="https://yourdomain.com/api/payment/wechat/notify"
            />
            <p class="mt-1 text-xs text-gray-500">
              微信支付异步通知地址
            </p>
          </div>
        </div>
      </div>

      <!-- 支付宝配置 -->
      <div class="bg-white shadow rounded-lg">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.277 3.506c-1.938 0-3.51 1.572-3.51 3.51s1.572 3.51 3.51 3.51 3.51-1.572 3.51-3.51-1.572-3.51-3.51-3.51zm-6.277 7.494c-3.866 0-7 3.134-7 7s3.134 7 7 7 7-3.134 7-7-3.134-7-7-7z"/>
                </svg>
              </div>
              <div>
                <h2 class="text-lg font-medium text-gray-900">支付宝</h2>
                <p class="text-sm text-gray-500">Alipay</p>
              </div>
            </div>
            <button
              @click="config.alipay.enabled = !config.alipay.enabled"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.alipay.enabled ? 'bg-blue-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.alipay.enabled ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>
        </div>

        <div v-if="config.alipay.enabled" class="p-6 space-y-4">
          <!-- App ID -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              App ID <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.alipay.appId"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="2021..."
            />
          </div>

          <!-- 应用私钥 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              应用私钥 (Private Key) <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="config.alipay.privateKey"
              rows="4"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
              placeholder="-----BEGIN RSA PRIVATE KEY-----&#10;...&#10;-----END RSA PRIVATE KEY-----"
            />
          </div>

          <!-- 支付宝公钥 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              支付宝公钥 (Public Key) <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="config.alipay.publicKey"
              rows="4"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
              placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
            />
          </div>

          <!-- 回调 URL -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              支付回调 URL
            </label>
            <input
              v-model="config.alipay.notifyUrl"
              type="url"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://yourdomain.com/api/payment/alipay/notify"
            />
            <p class="mt-1 text-xs text-gray-500">
              支付宝异步通知地址
            </p>
          </div>
        </div>
      </div>

      <!-- 通用设置 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">通用设置</h2>
        
        <div class="space-y-4">
          <!-- 测试模式 -->
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-medium text-gray-900">测试模式</h3>
              <p class="text-xs text-gray-500">启用后不会产生真实交易</p>
            </div>
            <button
              @click="config.testMode = !config.testMode"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.testMode ? 'bg-yellow-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.testMode ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="bg-white shadow rounded-lg px-6 py-4 flex items-center justify-end gap-3">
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

    <!-- 成功提示 -->
    <div
      v-if="showSuccess"
      class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      配置保存成功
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
  wechat: {
    enabled: false,
    appId: '',
    appSecret: '',
    mchId: '',
    apiKey: '',
    notifyUrl: '',
  },
  alipay: {
    enabled: false,
    appId: '',
    privateKey: '',
    publicKey: '',
    notifyUrl: '',
  },
  testMode: true,
});

// UI 状态
const showWechatSecret = ref(false);
const showWechatApiKey = ref(false);
const saving = ref(false);
const showSuccess = ref(false);

// 验证配置是否有效
const isConfigValid = computed(() => {
  if (config.value.wechat.enabled) {
    if (!config.value.wechat.appId || !config.value.wechat.appSecret || 
        !config.value.wechat.mchId || !config.value.wechat.apiKey) {
      return false;
    }
  }
  
  if (config.value.alipay.enabled) {
    if (!config.value.alipay.appId || !config.value.alipay.privateKey || 
        !config.value.alipay.publicKey) {
      return false;
    }
  }
  
  return config.value.wechat.enabled || config.value.alipay.enabled;
});

// 加载配置
const loadConfig = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (apolloClient) {
      const { data } = await apolloClient.query({
        query: gql`
          query GetPaymentSettings {
            paymentSettings {
              id
              key
              settings
            }
          }
        `,
        fetchPolicy: 'network-only',
      });

      if (data?.paymentSettings?.settings) {
        Object.assign(config.value, data.paymentSettings.settings);
        console.log('Payment settings loaded from backend:', data.paymentSettings.settings);
      }
    }
  } catch (error) {
    console.error('Failed to load payment config from backend:', error);
    // 降级到 localStorage
    const saved = localStorage.getItem('payment_config');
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
        mutation SavePaymentSettings($input: SaveSiteSettingsInput!) {
          savePaymentSettings(input: $input) {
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
    localStorage.setItem('payment_config', JSON.stringify(config.value));
    
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error: any) {
    console.error('Failed to save payment config:', error);
    alert('保存失败: ' + (error.message || '请重试'));
  } finally {
    saving.value = false;
  }
};

// 重置配置
const resetConfig = () => {
  if (confirm('确定要重置配置吗？')) {
    config.value = {
      wechat: {
        enabled: false,
        appId: '',
        appSecret: '',
        mchId: '',
        apiKey: '',
        notifyUrl: '',
      },
      alipay: {
        enabled: false,
        appId: '',
        privateKey: '',
        publicKey: '',
        notifyUrl: '',
      },
      testMode: true,
    };
  }
};

onMounted(() => {
  loadConfig();
});
</script>
