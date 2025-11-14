<template>
  <div>
    <!-- 页面标题 -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">主题配置</h1>
      <p class="mt-2 text-sm text-gray-700">自定义璞玉主题的外观和布局</p>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-sm text-gray-500">加载中...</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-sm text-red-600">加载失败: {{ error }}</p>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 左侧：配置表单 -->
      <div class="lg:col-span-2 space-y-6">
        <!-- 颜色配置 -->
        <div class="bg-white shadow rounded-lg p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">颜色配置</h2>
            <button
              @click="resetColors"
              type="button"
              class="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              恢复默认
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ColorPicker
              label="主背景色"
              v-model="config.primaryBackground"
              description="页面主要背景颜色"
            />
            <ColorPicker
              label="次背景色"
              v-model="config.secondaryBackground"
              description="卡片和内容区背景"
            />
            <ColorPicker
              label="标题文字"
              v-model="config.headingText"
              description="标题和重要文字颜色"
            />
            <ColorPicker
              label="强调色"
              v-model="config.accentColor"
              description="链接和按钮颜色"
            />
            <ColorPicker
              label="边框颜色"
              v-model="config.borderColor"
              description="分隔线和边框颜色"
            />
          </div>
        </div>

        <!-- 排版配置 -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">排版配置</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                字体系列
              </label>
              <select
                v-model="config.fontStack"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="system-serif">系统衬线字体</option>
                <option value="system-sans">系统无衬线字体</option>
                <option value="custom">自定义字体</option>
              </select>
            </div>

            <div v-if="config.fontStack === 'custom'">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                自定义字体 CSS
              </label>
              <textarea
                v-model="config.customFontCss"
                rows="3"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="@import url('https://fonts.googleapis.com/...');"
              />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  基础字号 (px)
                </label>
                <input
                  v-model.number="config.baseFontSize"
                  type="number"
                  min="14"
                  max="20"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  行高
                </label>
                <input
                  v-model.number="config.baseLineHeight"
                  type="number"
                  min="1.2"
                  max="2.5"
                  step="0.1"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                标题样式
              </label>
              <select
                v-model="config.headingStyle"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="CLASSIC">经典</option>
                <option value="MODERN">现代</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 布局与动效配置 -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">布局与动效</h2>
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  内容最大宽度 (px)
                </label>
                <input
                  v-model.number="config.contentMaxWidth"
                  type="number"
                  min="600"
                  max="1200"
                  step="10"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  圆角大小 (px)
                </label>
                <input
                  v-model.number="config.borderRadius"
                  type="number"
                  min="0"
                  max="20"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                阴影强度
              </label>
              <select
                v-model="config.shadowIntensity"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="NONE">无</option>
                <option value="SUBTLE">微妙</option>
                <option value="MEDIUM">中等</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  过渡速度 (ms)
                </label>
                <input
                  v-model.number="config.transitionSpeed"
                  type="number"
                  min="100"
                  max="500"
                  step="50"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  悬停效果
                </label>
                <select
                  v-model="config.hoverEffect"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option value="NONE">无</option>
                  <option value="LIFT_SHADOW">抬升阴影</option>
                  <option value="SCALE">缩放</option>
                </select>
              </div>
            </div>

            <div class="flex items-center space-x-6">
              <div class="flex items-center">
                <input
                  id="sidebarEnabled"
                  v-model="config.sidebarEnabled"
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label for="sidebarEnabled" class="ml-2 block text-sm text-gray-900">
                  启用侧边栏
                </label>
              </div>
              <div class="flex items-center">
                <input
                  id="smoothScrollEnabled"
                  v-model="config.smoothScrollEnabled"
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label for="smoothScrollEnabled" class="ml-2 block text-sm text-gray-900">
                  平滑滚动
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 保存按钮 -->
        <div class="flex justify-end space-x-3">
          <button
            type="button"
            @click="resetConfig"
            class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            重置
          </button>
          <button
            type="button"
            @click="saveConfig"
            :disabled="saving"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ saving ? '保存中...' : '保存配置' }}
          </button>
        </div>
      </div>

      <!-- 右侧：预览和操作 -->
      <div class="space-y-6">
        <!-- 预览卡片 -->
        <div class="bg-white shadow rounded-lg p-6 sticky top-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">实时预览</h3>
          <div
            class="border-2 border-gray-200 rounded-lg p-4 space-y-3"
            :style="{
              backgroundColor: config.primaryBackground,
              borderColor: config.borderColor,
            }"
          >
            <div
              class="rounded p-3"
              :style="{
                backgroundColor: config.secondaryBackground,
                borderRadius: config.borderRadius + 'px',
              }"
            >
              <h4
                class="font-bold mb-2"
                :style="{
                  color: config.headingText,
                  fontSize: (config.baseFontSize * 1.5) + 'px',
                }"
              >
                标题示例
              </h4>
              <p
                :style="{
                  fontSize: config.baseFontSize + 'px',
                  lineHeight: config.baseLineHeight,
                }"
              >
                这是一段示例文本，用于预览当前的主题配置效果。
              </p>
              <a
                href="#"
                class="inline-block mt-2"
                :style="{ color: config.accentColor }"
              >
                链接示例
              </a>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            <button
              @click="exportConfig"
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <ArrowDownTrayIcon class="h-4 w-4 mr-2" />
              导出配置
            </button>
            <button
              @click="importConfig"
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <ArrowUpTrayIcon class="h-4 w-4 mr-2" />
              导入配置
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowDownTrayIcon, ArrowUpTrayIcon } from '@heroicons/vue/24/outline';
import { gql } from '@apollo/client/core';

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const saving = ref(false);

// 默认配置
const defaultConfig = {
  primaryBackground: '#F8F7F2',
  secondaryBackground: '#FFFFFF',
  headingText: '#1F1F1F',
  accentColor: '#3A5F5B',
  borderColor: '#EAEAEA',
  fontStack: 'system-serif',
  customFontCss: '',
  baseFontSize: 17,
  baseLineHeight: 1.8,
  headingStyle: 'CLASSIC',
  contentMaxWidth: 720,
  sidebarEnabled: true,
  borderRadius: 6,
  shadowIntensity: 'SUBTLE',
  transitionSpeed: 300,
  hoverEffect: 'LIFT_SHADOW',
  smoothScrollEnabled: true,
};

const config = ref({ ...defaultConfig });
const loading = ref(false);
const error = ref<string | null>(null);
const currentHomePageModules = ref<any[]>([]);
const currentSidebarWidgets = ref<any[]>([]);

// GraphQL 查询
const GET_THEME_SETTINGS = gql`
  query GetThemeSettings($themeId: String!) {
    themeSettings(themeId: $themeId) {
      id
      themeId
      configJson {
        colors {
          primaryBackground
          secondaryBackground
          headingText
          accentColor
          borderColor
        }
        typography {
          fontStack
          customFontCss
          baseFontSize
          baseLineHeight
          headingStyle
        }
        layout {
          contentMaxWidth
          sidebarEnabled
          borderRadius
          shadowIntensity
          transitionSpeed
          hoverEffect
          smoothScrollEnabled
        }
        postListModules {
          type
          settings
          order
        }
      }
      homePageModules {
        id
        type
        settings
        order
        enabled
      }
      sidebarWidgets {
        id
        type
        title
        settings
        order
        enabled
      }
      updatedAt
    }
  }
`;

// 加载主题配置
// 存储完整的主题设置，用于保存时保留其他字段
const fullThemeSettings = ref<any>(null);

const loadThemeSettings = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;
    
    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }
    
    const result = await apolloClient.query({
      query: GET_THEME_SETTINGS,
      variables: { themeId: 'puyu' },
      fetchPolicy: 'network-only', // 改为network-only确保获取最新数据
    });
    
    if (result.data?.themeSettings) {
      const settings = result.data.themeSettings;
      fullThemeSettings.value = settings; // 保存完整设置
      const configJson = settings.configJson;
      
      config.value = {
        // 颜色配置
        primaryBackground: configJson.colors.primaryBackground,
        secondaryBackground: configJson.colors.secondaryBackground,
        headingText: configJson.colors.headingText,
        accentColor: configJson.colors.accentColor,
        borderColor: configJson.colors.borderColor,
        // 排版配置
        fontStack: configJson.typography.fontStack,
        customFontCss: configJson.typography.customFontCss || '',
        baseFontSize: configJson.typography.baseFontSize,
        baseLineHeight: configJson.typography.baseLineHeight,
        headingStyle: configJson.typography.headingStyle,
        // 布局配置
        contentMaxWidth: configJson.layout.contentMaxWidth,
        sidebarEnabled: configJson.layout.sidebarEnabled,
        borderRadius: configJson.layout.borderRadius,
        shadowIntensity: configJson.layout.shadowIntensity,
        transitionSpeed: configJson.layout.transitionSpeed,
        hoverEffect: configJson.layout.hoverEffect,
        smoothScrollEnabled: configJson.layout.smoothScrollEnabled,
      };
    }
  } catch (err: any) {
    error.value = err.message || '加载配置失败';
    console.error('Load theme settings error:', err);
  } finally {
    loading.value = false;
  }
};

// 页面挂载时加载配置
onMounted(() => {
  loadThemeSettings();
});

// 保存配置
const saveConfig = async () => {
  saving.value = true;

  try {
    const { $apollo } = useNuxtApp();
    const apolloClient = ($apollo as any)?.defaultClient;
    
    if (!apolloClient) {
      throw new Error('Apollo 客户端未初始化');
    }
    
    const SAVE_THEME_SETTINGS = gql`
      mutation SaveThemeSettings($input: SaveThemeSettingsInput!) {
        saveThemeSettings(input: $input) {
          id
          themeId
          configJson {
            colors {
              primaryBackground
              secondaryBackground
              headingText
              accentColor
              borderColor
            }
            typography {
              fontStack
              customFontCss
              baseFontSize
              baseLineHeight
              headingStyle
            }
            layout {
              contentMaxWidth
              sidebarEnabled
              borderRadius
              shadowIntensity
              transitionSpeed
              hoverEffect
              smoothScrollEnabled
            }
            postListModules {
              type
              settings
              order
            }
          }
          updatedAt
        }
      }
    `;

    // 将扁平配置转换为嵌套结构（仅保存样式配置）
    // 保留现有的postListModules，避免覆盖其他页面的配置
    const existingPostListModules = fullThemeSettings.value?.configJson?.postListModules || [];
    
    const configJson = {
      colors: {
        primaryBackground: config.value.primaryBackground,
        secondaryBackground: config.value.secondaryBackground,
        headingText: config.value.headingText,
        accentColor: config.value.accentColor,
        borderColor: config.value.borderColor,
      },
      typography: {
        fontStack: config.value.fontStack,
        customFontCss: config.value.customFontCss,
        baseFontSize: config.value.baseFontSize,
        baseLineHeight: config.value.baseLineHeight,
        headingStyle: config.value.headingStyle,
      },
      layout: {
        contentMaxWidth: config.value.contentMaxWidth,
        sidebarEnabled: config.value.sidebarEnabled,
        borderRadius: config.value.borderRadius,
        shadowIntensity: config.value.shadowIntensity,
        transitionSpeed: config.value.transitionSpeed,
        hoverEffect: config.value.hoverEffect,
        smoothScrollEnabled: config.value.smoothScrollEnabled,
      },
      postListModules: existingPostListModules, // 保留现有配置
    };

    await apolloClient.mutate({
      mutation: SAVE_THEME_SETTINGS,
      variables: {
        input: {
          themeId: 'puyu',
          configJson,
        },
      },
    });

    alert('配置保存成功！');
    await loadThemeSettings(); // 重新加载配置
  } catch (err: any) {
    alert('保存失败: ' + err.message);
    console.error('Save theme settings error:', err);
  } finally {
    saving.value = false;
  }
};

// 重置配置
const resetConfig = () => {
  if (confirm('确定要重置为默认配置吗？')) {
    config.value = { ...defaultConfig };
  }
};

// 恢复默认颜色
const resetColors = () => {
  if (confirm('确定要恢复默认颜色配置吗？')) {
    config.value.primaryBackground = defaultConfig.primaryBackground;
    config.value.secondaryBackground = defaultConfig.secondaryBackground;
    config.value.headingText = defaultConfig.headingText;
    config.value.accentColor = defaultConfig.accentColor;
    config.value.borderColor = defaultConfig.borderColor;
  }
};

// 导出配置
const exportConfig = () => {
  const dataStr = JSON.stringify(config.value, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'theme-config.json';
  link.click();
  URL.revokeObjectURL(url);
};

// 导入配置
const importConfig = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json';
  input.onchange = (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event: any) => {
        try {
          const imported = JSON.parse(event.target.result);
          config.value = { ...defaultConfig, ...imported };
          alert('配置导入成功！');
        } catch (err) {
          alert('导入失败：文件格式错误');
        }
      };
      reader.readAsText(file);
    }
  };
  input.click();
};
</script>
