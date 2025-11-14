<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">基本设置</h1>
      <p class="mt-1 text-sm text-gray-600">配置网站基本信息和参数</p>
    </div>

    <!-- 设置表单 -->
    <div class="bg-white rounded-lg shadow">
      <div class="p-6">
        <div class="space-y-6">
          <!-- 网站信息 -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">网站信息</h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">网站名称</label>
                <input
                  type="text"
                  v-model="settings.siteName"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="墨流博客"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">网站描述</label>
                <textarea
                  v-model="settings.siteDescription"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="一个现代化的博客系统"
                ></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">网站 URL</label>
                <input
                  type="url"
                  v-model="settings.siteUrl"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://example.com"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">网站 Logo</label>
                <div class="flex items-center gap-3">
                  <input
                    type="url"
                    v-model="settings.siteLogo"
                    class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://example.com/logo.png"
                  />
                  <img
                    v-if="settings.siteLogo"
                    :src="settings.siteLogo"
                    alt="Logo 预览"
                    class="h-10 w-auto object-contain border border-gray-200 rounded"
                  />
                </div>
                <p class="mt-1 text-xs text-gray-500">建议尺寸：200x50 像素，支持 PNG、SVG 格式</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">网站 Favicon</label>
                <div class="flex items-center gap-3">
                  <input
                    type="url"
                    v-model="settings.siteFavicon"
                    class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://example.com/favicon.ico"
                  />
                  <img
                    v-if="settings.siteFavicon"
                    :src="settings.siteFavicon"
                    alt="Favicon 预览"
                    class="h-8 w-8 object-contain border border-gray-200 rounded"
                  />
                </div>
                <p class="mt-1 text-xs text-gray-500">建议尺寸：32x32 或 64x64 像素，支持 ICO、PNG 格式</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">社交分享图片 (可选)</label>
                <div class="flex items-center gap-3">
                  <input
                    type="url"
                    v-model="settings.siteOgImage"
                    class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://example.com/og-image.jpg"
                  />
                  <img
                    v-if="settings.siteOgImage"
                    :src="settings.siteOgImage"
                    alt="OG 图片预览"
                    class="h-10 w-auto object-contain border border-gray-200 rounded"
                  />
                </div>
                <p class="mt-1 text-xs text-gray-500">用于社交媒体分享，建议尺寸：1200x630 像素</p>
              </div>
            </div>
          </div>

          <!-- 语言和时区 -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">语言和时区</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">默认语言</label>
                <select
                  v-model="settings.language"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="zh-CN">简体中文</option>
                  <option value="zh-TW">繁体中文</option>
                  <option value="en-US">English</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">时区</label>
                <select
                  v-model="settings.timezone"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Asia/Shanghai">中国标准时间 (UTC+8)</option>
                  <option value="Asia/Hong_Kong">香港时间 (UTC+8)</option>
                  <option value="Asia/Taipei">台北时间 (UTC+8)</option>
                  <option value="UTC">协调世界时 (UTC)</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 法律与版权 -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">法律与版权</h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">版权声明</label>
                <input
                  v-model="settings.copyright"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="© 2024 墨流博客. All rights reserved."
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">ICP 备案号</label>
                <input
                  v-model="settings.icpLicense"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="京ICP备12345678号"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">公安备案号</label>
                <input
                  v-model="settings.policeRecord"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="京公网安备 11010502012345号"
                />
              </div>
            </div>
          </div>

          <!-- 统计代码 -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">统计代码</h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Google Analytics ID
                </label>
                <input
                  v-model="settings.analytics.googleAnalyticsId"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="G-XXXXXXXXXX 或 UA-XXXXXXXXX-X"
                />
                <p class="mt-1 text-xs text-gray-500">
                  从 <a href="https://analytics.google.com" target="_blank" class="text-indigo-600 hover:underline">Google Analytics</a> 获取
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  百度统计 ID
                </label>
                <input
                  v-model="settings.analytics.baiduAnalyticsId"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
                <p class="mt-1 text-xs text-gray-500">
                  从 <a href="https://tongji.baidu.com" target="_blank" class="text-indigo-600 hover:underline">百度统计</a> 获取
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  自定义统计代码
                </label>
                <textarea
                  v-model="settings.analytics.customCode"
                  rows="4"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  placeholder="<!-- 在此粘贴第三方统计代码 -->"
                ></textarea>
                <p class="mt-1 text-xs text-gray-500">
                  支持任何第三方统计服务的代码片段
                </p>
              </div>
            </div>
          </div>

          <!-- 内容设置 -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">内容设置</h3>
            <div class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">每页文章数</label>
                  <input
                    type="number"
                    v-model="settings.postsPerPage"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="10"
                    min="1"
                    max="100"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">摘要长度（字符）</label>
                  <input
                    type="number"
                    v-model="settings.excerptLength"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="200"
                    min="50"
                    max="500"
                  />
                </div>
              </div>
              <div class="flex items-center justify-between py-2">
                <div>
                  <h4 class="text-sm font-medium text-gray-900">允许评论</h4>
                  <p class="text-sm text-gray-500">允许用户对文章发表评论</p>
                </div>
                <button
                  @click="settings.commentsEnabled = !settings.commentsEnabled"
                  :class="[
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
                    settings.commentsEnabled ? 'bg-indigo-600' : 'bg-gray-200'
                  ]"
                >
                  <span
                    :class="[
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                      settings.commentsEnabled ? 'translate-x-5' : 'translate-x-0'
                    ]"
                  />
                </button>
              </div>
              <div class="flex items-center justify-between py-2">
                <div>
                  <h4 class="text-sm font-medium text-gray-900">评论需要审核</h4>
                  <p class="text-sm text-gray-500">新评论需要管理员审核后才能显示</p>
                </div>
                <button
                  @click="settings.commentModeration = !settings.commentModeration"
                  :class="[
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
                    settings.commentModeration ? 'bg-indigo-600' : 'bg-gray-200'
                  ]"
                >
                  <span
                    :class="[
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                      settings.commentModeration ? 'translate-x-5' : 'translate-x-0'
                    ]"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 保存按钮 -->
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-end gap-3">
        <button
          @click="resetSettings"
          class="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50"
        >
          重置
        </button>
        <button
          @click="saveSettings"
          :disabled="saving"
          class="px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ saving ? '保存中...' : '保存设置' }}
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
      设置保存成功
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: 'auth',
  layout: 'default',
});

const settings = ref({
  siteName: '墨流博客',
  siteDescription: '一个现代化的博客系统',
  siteUrl: 'https://example.com',
  siteLogo: '',
  siteFavicon: '',
  siteOgImage: '',
  copyright: '© 2024 墨流博客. All rights reserved.',
  icpLicense: '',
  policeRecord: '',
  analytics: {
    googleAnalyticsId: '',
    baiduAnalyticsId: '',
    customCode: '',
  },
  language: 'zh-CN',
  timezone: 'Asia/Shanghai',
  postsPerPage: 10,
  excerptLength: 200,
  commentsEnabled: true,
  commentModeration: true,
});

const saving = ref(false);
const showSuccess = ref(false);

// 从后端加载设置
onMounted(async () => {
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (apolloClient) {
      const { data } = await apolloClient.query({
        query: gql`
          query GetSiteSettings {
            siteSettings {
              id
              key
              settings
            }
          }
        `,
        fetchPolicy: 'network-only', // 总是从网络获取最新数据
      });

      if (data?.siteSettings?.settings) {
        Object.assign(settings.value, data.siteSettings.settings);
        console.log('Settings loaded from backend:', data.siteSettings.settings);
      }
    }
  } catch (error) {
    console.error('Failed to load settings from backend:', error);
    // 如果后端加载失败，尝试从 localStorage 加载
    const saved = localStorage.getItem('basic_settings');
    if (saved) {
      try {
        Object.assign(settings.value, JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load settings from localStorage:', e);
      }
    }
  }
});

// 保存设置
const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    // 调用后端 API 保存设置
    await apolloClient.mutate({
      mutation: gql`
        mutation SaveSiteSettings($input: SaveSiteSettingsInput!) {
          saveSiteSettings(input: $input) {
            id
            key
            settings
          }
        }
      `,
      variables: {
        input: {
          settings: settings.value,
        },
      },
    });
    
    // 同时保存到 localStorage 作为缓存
    localStorage.setItem('basic_settings', JSON.stringify(settings.value));
    
    // 清除 Gateway 缓存
    try {
      await fetch('http://localhost:4000/cache/invalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pattern: 'siteSettings',
        }),
      });
      console.log('Gateway cache invalidated');
    } catch (cacheError) {
      console.warn('Failed to invalidate gateway cache:', cacheError);
    }
    
    console.log('Settings saved successfully');
    
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error: any) {
    console.error('Save settings error:', error);
    alert('保存失败: ' + (error.message || '请重试'));
  } finally {
    saving.value = false;
  }
};

// 重置设置
const resetSettings = () => {
  if (confirm('确定要重置所有设置吗？')) {
    settings.value = {
      siteName: '墨流博客',
      siteDescription: '一个现代化的博客系统',
      siteUrl: 'https://example.com',
      siteLogo: '',
      siteFavicon: '',
      siteOgImage: '',
      copyright: '© 2024 墨流博客. All rights reserved.',
      icpLicense: '',
      policeRecord: '',
      analytics: {
        googleAnalyticsId: '',
        baiduAnalyticsId: '',
        customCode: '',
      },
      language: 'zh-CN',
      timezone: 'Asia/Shanghai',
      postsPerPage: 10,
      excerptLength: 200,
      commentsEnabled: true,
      commentModeration: true,
    };
  }
};
</script>