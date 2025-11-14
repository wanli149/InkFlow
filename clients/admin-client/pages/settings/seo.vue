<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">SEO 设置</h1>
      <p class="mt-2 text-sm text-gray-700">配置网站 SEO、RSS Feed 和 Sitemap</p>
    </div>

    <!-- 配置表单 -->
    <div class="space-y-6">
      <!-- 网站基本信息 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">网站基本信息</h2>
        
        <div class="space-y-4">
          <!-- 网站名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              网站名称 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.site.name"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="墨流 InkFlow"
            />
          </div>

          <!-- 网站描述 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              网站描述 <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="config.site.description"
              rows="3"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="一个基于 GraphQL Federation 的现代化博客系统"
            />
            <p class="mt-1 text-xs text-gray-500">
              建议长度：150-160 个字符
            </p>
          </div>

          <!-- 关键词 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              关键词
            </label>
            <input
              v-model="keywordsInput"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="博客, GraphQL, NestJS, Nuxt.js"
              @blur="updateKeywords"
            />
            <p class="mt-1 text-xs text-gray-500">
              用逗号分隔多个关键词
            </p>
            <div v-if="config.site.keywords.length" class="mt-2 flex flex-wrap gap-2">
              <span
                v-for="(keyword, index) in config.site.keywords"
                :key="index"
                class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
              >
                {{ keyword }}
                <button @click="removeKeyword(index)" class="hover:text-blue-900">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            </div>
          </div>

          <!-- 网站 URL -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              网站 URL <span class="text-red-500">*</span>
            </label>
            <input
              v-model="config.site.url"
              type="url"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://yourdomain.com"
            />
          </div>

          <!-- Logo URL -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Logo URL
            </label>
            <input
              v-model="config.site.logo"
              type="url"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://yourdomain.com/logo.png"
            />
            <p class="mt-1 text-xs text-gray-500">
              用于 Open Graph 和 Twitter Card
            </p>
          </div>
        </div>
      </div>

      <!-- RSS Feed 配置 -->
      <div class="bg-white shadow rounded-lg">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-medium text-gray-900">RSS Feed</h2>
              <p class="text-sm text-gray-500 mt-1">配置 RSS 订阅源</p>
            </div>
            <button
              @click="config.rss.enabled = !config.rss.enabled"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.rss.enabled ? 'bg-blue-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.rss.enabled ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>
        </div>

        <div v-if="config.rss.enabled" class="p-6 space-y-4">
          <!-- 条目数量 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Feed 条目数量
            </label>
            <input
              v-model.number="config.rss.itemCount"
              type="number"
              min="10"
              max="100"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p class="mt-1 text-xs text-gray-500">
              RSS Feed 中包含的最新文章数量
            </p>
          </div>

          <!-- 完整内容 -->
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-medium text-gray-900">包含完整内容</h3>
              <p class="text-xs text-gray-500">启用后 Feed 包含文章全文，否则只包含摘要</p>
            </div>
            <button
              @click="config.rss.fullContent = !config.rss.fullContent"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.rss.fullContent ? 'bg-blue-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.rss.fullContent ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>

          <!-- RSS URL -->
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm font-medium text-gray-700 mb-2">RSS Feed URL</div>
            <div class="flex items-center gap-2">
              <code class="flex-1 text-sm text-gray-600 bg-white px-3 py-2 rounded border">
                {{ config.site.url }}/rss.xml
              </code>
              <button
                @click="copyToClipboard(`${config.site.url}/rss.xml`)"
                class="px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                复制
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Sitemap 配置 -->
      <div class="bg-white shadow rounded-lg">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-medium text-gray-900">Sitemap</h2>
              <p class="text-sm text-gray-500 mt-1">配置网站地图</p>
            </div>
            <button
              @click="config.sitemap.enabled = !config.sitemap.enabled"
              :class="[
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                config.sitemap.enabled ? 'bg-blue-600' : 'bg-gray-200'
              ]"
            >
              <span
                :class="[
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  config.sitemap.enabled ? 'translate-x-6' : 'translate-x-1'
                ]"
              />
            </button>
          </div>
        </div>

        <div v-if="config.sitemap.enabled" class="p-6 space-y-4">
          <!-- 更新频率 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              更新频率
            </label>
            <select
              v-model="config.sitemap.updateFrequency"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="daily">每天</option>
              <option value="weekly">每周</option>
              <option value="monthly">每月</option>
            </select>
          </div>

          <!-- 排除路径 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              排除路径
            </label>
            <textarea
              v-model="excludePathsInput"
              rows="3"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="/admin&#10;/login&#10;/register"
              @blur="updateExcludePaths"
            />
            <p class="mt-1 text-xs text-gray-500">
              每行一个路径，这些路径不会包含在 Sitemap 中
            </p>
          </div>

          <!-- Sitemap URL -->
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm font-medium text-gray-700 mb-2">Sitemap URL</div>
            <div class="flex items-center gap-2">
              <code class="flex-1 text-sm text-gray-600 bg-white px-3 py-2 rounded border">
                {{ config.site.url }}/sitemap.xml
              </code>
              <button
                @click="copyToClipboard(`${config.site.url}/sitemap.xml`)"
                class="px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                复制
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分析工具 -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">分析工具</h2>
        
        <div class="space-y-4">
          <!-- Google Analytics -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Google Analytics ID
            </label>
            <input
              v-model="config.analytics.googleAnalyticsId"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="G-XXXXXXXXXX 或 UA-XXXXXXXXX-X"
            />
          </div>

          <!-- 百度统计 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              百度统计 ID
            </label>
            <input
              v-model="config.analytics.baiduAnalyticsId"
              type="text"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            />
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="bg-white shadow rounded-lg px-6 py-4 flex items-center justify-between">
        <div class="flex gap-3">
          <button
            @click="generateSitemap"
            :disabled="!config.sitemap.enabled || generating"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {{ generating ? '生成中...' : '重新生成 Sitemap' }}
          </button>
        </div>
        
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
  site: {
    name: '',
    description: '',
    keywords: [] as string[],
    url: '',
    logo: '',
  },
  rss: {
    enabled: true,
    itemCount: 20,
    fullContent: false,
  },
  sitemap: {
    enabled: true,
    updateFrequency: 'weekly' as 'daily' | 'weekly' | 'monthly',
    excludePaths: [] as string[],
  },
  analytics: {
    googleAnalyticsId: '',
    baiduAnalyticsId: '',
  },
});

// UI 状态
const keywordsInput = ref('');
const excludePathsInput = ref('');
const saving = ref(false);
const generating = ref(false);
const showSuccess = ref(false);
const successMessage = ref('');

// 验证配置
const isConfigValid = computed(() => {
  return config.value.site.name && 
         config.value.site.description && 
         config.value.site.url;
});

// 更新关键词
const updateKeywords = () => {
  if (keywordsInput.value) {
    config.value.site.keywords = keywordsInput.value
      .split(',')
      .map(k => k.trim())
      .filter(k => k);
  }
};

// 移除关键词
const removeKeyword = (index: number) => {
  config.value.site.keywords.splice(index, 1);
  keywordsInput.value = config.value.site.keywords.join(', ');
};

// 更新排除路径
const updateExcludePaths = () => {
  if (excludePathsInput.value) {
    config.value.sitemap.excludePaths = excludePathsInput.value
      .split('\n')
      .map(p => p.trim())
      .filter(p => p);
  }
};

// 复制到剪贴板
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    successMessage.value = '已复制到剪贴板';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 2000);
  } catch (error) {
    alert('复制失败');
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
          query GetSeoSettings {
            seoSettings {
              id
              key
              settings
            }
          }
        `,
        fetchPolicy: 'network-only',
      });

      if (data?.seoSettings?.settings) {
        Object.assign(config.value, data.seoSettings.settings);
        keywordsInput.value = config.value.site.keywords.join(', ');
        excludePathsInput.value = config.value.sitemap.excludePaths.join('\n');
        console.log('SEO settings loaded from backend:', data.seoSettings.settings);
      }
    }
  } catch (error) {
    console.error('Failed to load SEO config from backend:', error);
    // 降级到 localStorage
    const saved = localStorage.getItem('seo_config');
    if (saved) {
      config.value = JSON.parse(saved);
      keywordsInput.value = config.value.site.keywords.join(', ');
      excludePathsInput.value = config.value.sitemap.excludePaths.join('\n');
    }
  }
};

// 保存配置
const saveConfig = async () => {
  saving.value = true;
  try {
    updateKeywords();
    updateExcludePaths();
    
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;

    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }

    await apolloClient.mutate({
      mutation: gql`
        mutation SaveSeoSettings($input: SaveSiteSettingsInput!) {
          saveSeoSettings(input: $input) {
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
    localStorage.setItem('seo_config', JSON.stringify(config.value));
    
    successMessage.value = '配置保存成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error: any) {
    console.error('Failed to save SEO config:', error);
    alert('保存失败: ' + (error.message || '请重试'));
  } finally {
    saving.value = false;
  }
};

// 生成 Sitemap
const generateSitemap = async () => {
  generating.value = true;
  try {
    // TODO: 调用后端 API 重新生成 Sitemap
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    successMessage.value = 'Sitemap 生成成功';
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
    alert('生成失败，请重试');
  } finally {
    generating.value = false;
  }
};

// 重置配置
const resetConfig = () => {
  if (confirm('确定要重置配置吗？')) {
    config.value = {
      site: {
        name: '',
        description: '',
        keywords: [],
        url: '',
        logo: '',
      },
      rss: {
        enabled: true,
        itemCount: 20,
        fullContent: false,
      },
      sitemap: {
        enabled: true,
        updateFrequency: 'weekly',
        excludePaths: [],
      },
      analytics: {
        googleAnalyticsId: '',
        baiduAnalyticsId: '',
      },
    };
    keywordsInput.value = '';
    excludePathsInput.value = '';
  }
};

onMounted(() => {
  loadConfig();
});
</script>
