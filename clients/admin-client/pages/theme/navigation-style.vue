<template>
  <div class="navigation-style-page">
    <div class="page-header">
      <h1>导航样式配置</h1>
      <p class="text-gray-600">自定义网站导航栏和页脚的外观样式</p>
    </div>

    <div class="content-wrapper">
      <!-- 样式预设选择 -->
      <section class="config-section">
        <h2>样式预设</h2>
        <p class="section-desc">选择一个预设样式快速开始，或自定义配置</p>
        
        <div class="preset-grid">
          <div
            v-for="preset in stylePresets"
            :key="preset.id"
            class="preset-card"
            :class="{ active: selectedPreset === preset.id }"
            @click="applyPreset(preset)"
          >
            <div class="preset-preview">
              <div class="preview-header" :style="getPreviewStyle(preset)">
                <div class="preview-logo">Logo</div>
                <div class="preview-nav">
                  <span>首页</span>
                  <span>文章</span>
                  <span>关于</span>
                </div>
              </div>
            </div>
            <div class="preset-info">
              <h3>{{ preset.name }}</h3>
              <p>{{ preset.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 顶部导航配置 -->
      <section class="config-section">
        <h2>顶部导航栏</h2>
        
        <div class="config-grid">
          <!-- 布局设置 -->
          <div class="config-group">
            <h3>布局设置</h3>
            
            <div class="form-field">
              <label>布局模式</label>
              <select v-model="headerStyle.layout">
                <option value="horizontal">水平布局</option>
                <option value="vertical">垂直布局</option>
                <option value="mega">大型菜单</option>
              </select>
            </div>

            <div class="form-field">
              <label>高度</label>
              <select v-model="headerStyle.height">
                <option value="compact">紧凑</option>
                <option value="normal">正常</option>
                <option value="large">大</option>
              </select>
            </div>

            <div class="form-field">
              <label>最大宽度</label>
              <select v-model="headerStyle.maxWidth">
                <option value="full">全宽</option>
                <option value="container">容器</option>
                <option value="narrow">窄</option>
              </select>
            </div>
          </div>

          <!-- 背景设置 -->
          <div class="config-group">
            <h3>背景设置</h3>
            
            <div class="form-field">
              <label>背景类型</label>
              <select v-model="headerStyle.background.type">
                <option value="solid">纯色</option>
                <option value="blur">毛玻璃</option>
                <option value="gradient">渐变</option>
                <option value="transparent">透明</option>
              </select>
            </div>

            <div v-if="headerStyle.background.type !== 'transparent'" class="form-field">
              <label>背景颜色</label>
              <input v-model="headerStyle.background.color" type="color" />
            </div>

            <div class="form-field">
              <label>不透明度</label>
              <input
                v-model.number="headerStyle.background.opacity"
                type="range"
                min="0"
                max="1"
                step="0.1"
              />
              <span class="value">{{ headerStyle.background.opacity }}</span>
            </div>

            <div v-if="headerStyle.background.type === 'blur'" class="form-field">
              <label>模糊强度</label>
              <input
                v-model.number="headerStyle.background.blurIntensity"
                type="range"
                min="0"
                max="50"
              />
              <span class="value">{{ headerStyle.background.blurIntensity }}px</span>
            </div>
          </div>

          <!-- 边框和阴影 -->
          <div class="config-group">
            <h3>边框和阴影</h3>
            
            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="headerStyle.border.enabled" type="checkbox" />
                启用边框
              </label>
            </div>

            <div v-if="headerStyle.border.enabled" class="form-field">
              <label>边框位置</label>
              <select v-model="headerStyle.border.position">
                <option value="top">顶部</option>
                <option value="bottom">底部</option>
                <option value="both">两侧</option>
              </select>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="headerStyle.shadow.enabled" type="checkbox" />
                启用阴影
              </label>
            </div>

            <div v-if="headerStyle.shadow.enabled" class="form-field">
              <label>阴影大小</label>
              <select v-model="headerStyle.shadow.size">
                <option value="sm">小</option>
                <option value="md">中</option>
                <option value="lg">大</option>
                <option value="xl">超大</option>
              </select>
            </div>
          </div>

          <!-- 粘性设置 -->
          <div class="config-group">
            <h3>粘性设置</h3>
            
            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="headerStyle.sticky.enabled" type="checkbox" />
                启用粘性导航
              </label>
            </div>

            <div v-if="headerStyle.sticky.enabled">
              <div class="form-field">
                <label class="checkbox-label">
                  <input v-model="headerStyle.sticky.hideOnScrollDown" type="checkbox" />
                  向下滚动时隐藏
                </label>
              </div>

              <div class="form-field">
                <label class="checkbox-label">
                  <input v-model="headerStyle.sticky.showOnScrollUp" type="checkbox" />
                  向上滚动时显示
                </label>
              </div>

              <div class="form-field">
                <label class="checkbox-label">
                  <input v-model="headerStyle.sticky.shrinkOnScroll" type="checkbox" />
                  滚动时缩小
                </label>
              </div>
            </div>
          </div>

          <!-- 动画设置 -->
          <div class="config-group">
            <h3>动画设置</h3>
            
            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="headerStyle.animation.enabled" type="checkbox" />
                启用动画
              </label>
            </div>

            <div v-if="headerStyle.animation.enabled">
              <div class="form-field">
                <label>悬停效果</label>
                <select v-model="headerStyle.animation.itemHover">
                  <option value="underline">下划线</option>
                  <option value="background">背景</option>
                  <option value="scale">缩放</option>
                  <option value="glow">发光</option>
                  <option value="slide">滑动</option>
                  <option value="none">无</option>
                </select>
              </div>

              <div class="form-field">
                <label>下拉菜单过渡</label>
                <select v-model="headerStyle.animation.dropdownTransition">
                  <option value="fade">淡入</option>
                  <option value="slide">滑动</option>
                  <option value="scale">缩放</option>
                  <option value="flip">翻转</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 字体设置 -->
          <div class="config-group">
            <h3>字体设置</h3>
            
            <div class="form-field">
              <label>字体大小</label>
              <select v-model="headerStyle.typography.fontSize">
                <option value="sm">小</option>
                <option value="base">正常</option>
                <option value="lg">大</option>
              </select>
            </div>

            <div class="form-field">
              <label>字重</label>
              <select v-model="headerStyle.typography.fontWeight">
                <option value="normal">正常</option>
                <option value="medium">中等</option>
                <option value="semibold">半粗</option>
                <option value="bold">粗体</option>
              </select>
            </div>

            <div class="form-field">
              <label>文本转换</label>
              <select v-model="headerStyle.typography.textTransform">
                <option value="none">无</option>
                <option value="uppercase">大写</option>
                <option value="lowercase">小写</option>
                <option value="capitalize">首字母大写</option>
              </select>
            </div>
          </div>

          <!-- 颜色设置 -->
          <div class="config-group">
            <h3>颜色设置</h3>
            
            <div class="form-field">
              <label>文本颜色</label>
              <input v-model="headerStyle.colors.text" type="color" />
            </div>

            <div class="form-field">
              <label>悬停颜色</label>
              <input v-model="headerStyle.colors.textHover" type="color" />
            </div>

            <div class="form-field">
              <label>激活颜色</label>
              <input v-model="headerStyle.colors.textActive" type="color" />
            </div>

            <div class="form-field">
              <label>强调色</label>
              <input v-model="headerStyle.colors.accent" type="color" />
            </div>
          </div>
        </div>
      </section>

      <!-- 公告栏配置 -->
      <section class="config-section">
        <h2>公告栏</h2>
        
        <div class="form-field">
          <label class="checkbox-label">
            <input v-model="announcement.enabled" type="checkbox" />
            启用公告栏
          </label>
        </div>

        <div v-if="announcement.enabled" class="config-grid">
          <div class="config-group">
            <div class="form-field">
              <label>公告内容</label>
              <input v-model="announcement.content" type="text" placeholder="输入公告内容" />
            </div>

            <div class="form-field">
              <label>链接地址</label>
              <input v-model="announcement.link" type="text" placeholder="可选" />
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="announcement.dismissible" type="checkbox" />
                允许关闭
              </label>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="announcement.showIcon" type="checkbox" />
                显示图标
              </label>
            </div>
          </div>

          <div class="config-group">
            <h3>样式设置</h3>
            
            <div class="form-field">
              <label>背景颜色</label>
              <input v-model="announcement.style.background" type="color" />
            </div>

            <div class="form-field">
              <label>文本颜色</label>
              <input v-model="announcement.style.textColor" type="color" />
            </div>

            <div class="form-field">
              <label>位置</label>
              <select v-model="announcement.style.position">
                <option value="top">顶部</option>
                <option value="bottom">底部</option>
              </select>
            </div>

            <div class="form-field">
              <label>动画</label>
              <select v-model="announcement.style.animation">
                <option value="none">无</option>
                <option value="slide">滑动</option>
                <option value="fade">淡入</option>
                <option value="bounce">弹跳</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- 页脚配置 -->
      <section class="config-section">
        <h2>页脚配置</h2>
        
        <div class="form-field">
          <label>布局模式</label>
          <select v-model="footerConfig.layout">
            <option value="multi-column">多列布局</option>
            <option value="centered">居中布局</option>
            <option value="minimal">极简布局</option>
            <option value="split">分离布局</option>
          </select>
        </div>

        <div class="config-grid">
          <div class="config-group">
            <h3>显示选项</h3>
            
            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="footerConfig.showSocialMedia" type="checkbox" />
                显示社交媒体
              </label>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="footerConfig.showFriendLinks" type="checkbox" />
                显示友情链接
              </label>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="footerConfig.showCopyright" type="checkbox" />
                显示版权信息
              </label>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="footerConfig.showBeian" type="checkbox" />
                显示备案信息
              </label>
            </div>
          </div>

          <div class="config-group">
            <h3>样式设置</h3>
            
            <div class="form-field">
              <label>背景颜色</label>
              <input v-model="footerConfig.style.background" type="color" />
            </div>

            <div class="form-field">
              <label>文本颜色</label>
              <input v-model="footerConfig.style.textColor" type="color" />
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="footerConfig.style.borderTop" type="checkbox" />
                顶部边框
              </label>
            </div>

            <div class="form-field">
              <label>内边距</label>
              <select v-model="footerConfig.style.padding">
                <option value="sm">小</option>
                <option value="md">中</option>
                <option value="lg">大</option>
                <option value="xl">超大</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- 移动端配置 -->
      <section class="config-section">
        <h2>移动端配置</h2>
        
        <div class="config-grid">
          <div class="config-group">
            <div class="form-field">
              <label>菜单样式</label>
              <select v-model="mobileConfig.menuStyle">
                <option value="slide">侧滑</option>
                <option value="overlay">覆盖</option>
                <option value="push">推动</option>
                <option value="bottom-sheet">底部抽屉</option>
              </select>
            </div>

            <div class="form-field">
              <label>汉堡图标样式</label>
              <select v-model="mobileConfig.hamburgerStyle">
                <option value="default">默认</option>
                <option value="arrow">箭头</option>
                <option value="cross">叉号</option>
                <option value="minimal">极简</option>
              </select>
            </div>
          </div>

          <div class="config-group">
            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="mobileConfig.showSearch" type="checkbox" />
                显示搜索
              </label>
            </div>

            <div class="form-field">
              <label class="checkbox-label">
                <input v-model="mobileConfig.showSocialMedia" type="checkbox" />
                显示社交媒体
              </label>
            </div>
          </div>
        </div>
      </section>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button class="btn-secondary" @click="resetToDefault">重置为默认</button>
        <button class="btn-secondary" @click="previewChanges">预览</button>
        <button class="btn-primary" @click="saveSettings" :disabled="saving">
          {{ saving ? '保存中...' : '保存设置' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { gql } from '@apollo/client/core';

// 样式预设
const stylePresets = ref([
  {
    id: 'default',
    name: '默认样式',
    description: '经典的导航栏样式',
  },
  {
    id: 'centered',
    name: '居中样式',
    description: 'Logo 和导航项居中对齐',
  },
  {
    id: 'split',
    name: '分离样式',
    description: 'Logo 和导航项分离布局',
  },
  {
    id: 'minimal',
    name: '极简样式',
    description: '极简设计，突出内容',
  },
  {
    id: 'modern',
    name: '现代样式',
    description: '毛玻璃效果，科技感十足',
  },
  {
    id: 'classic',
    name: '经典样式',
    description: '传统博客风格',
  },
]);

const selectedPreset = ref('default');
const saving = ref(false);

// 导航栏样式配置
const headerStyle = ref({
  preset: 'default',
  layout: 'horizontal',
  height: 'normal',
  maxWidth: 'container',
  background: {
    type: 'solid',
    color: '#ffffff',
    opacity: 1,
    blurIntensity: 10,
  },
  border: {
    enabled: true,
    position: 'bottom',
    color: '#e5e7eb',
    width: 1,
  },
  shadow: {
    enabled: false,
    size: 'sm',
  },
  sticky: {
    enabled: true,
    hideOnScrollDown: false,
    showOnScrollUp: true,
    shrinkOnScroll: false,
    offset: 0,
  },
  animation: {
    enabled: true,
    itemHover: 'underline',
    dropdownTransition: 'fade',
    duration: 200,
  },
  typography: {
    fontSize: 'base',
    fontWeight: 'medium',
    textTransform: 'none',
    letterSpacing: 'normal',
  },
  colors: {
    text: '#1f2937',
    textHover: '#3b82f6',
    textActive: '#2563eb',
    accent: '#3b82f6',
  },
});

// 公告栏配置
const announcement = ref({
  enabled: false,
  content: '',
  link: '',
  dismissible: true,
  showIcon: true,
  icon: 'i-heroicons-megaphone',
  style: {
    background: '#3b82f6',
    textColor: '#ffffff',
    borderColor: '#2563eb',
    position: 'top',
    animation: 'slide',
  },
});

// 页脚配置
const footerConfig = ref({
  layout: 'multi-column',
  style: {
    background: '#f9fafb',
    textColor: '#6b7280',
    borderTop: true,
    padding: 'lg',
  },
  showSocialMedia: true,
  showFriendLinks: true,
  showCopyright: true,
  showBeian: true,
});

// 移动端配置
const mobileConfig = ref({
  menuStyle: 'slide',
  showSearch: true,
  showSocialMedia: true,
  hamburgerStyle: 'default',
});

// 应用预设
const applyPreset = async (preset: any) => {
  selectedPreset.value = preset.id;
  
  // 从预设加载样式配置
  const presetStyles: Record<string, any> = {
    default: {
      preset: 'default',
      layout: 'horizontal',
      height: 'normal',
      maxWidth: 'container',
      background: { type: 'solid', color: '#ffffff', opacity: 1 },
      border: { enabled: true, position: 'bottom', color: '#e5e7eb' },
      shadow: { enabled: false },
      sticky: { enabled: true, hideOnScrollDown: false, showOnScrollUp: true },
      animation: { enabled: true, itemHover: 'underline', dropdownTransition: 'fade' },
      typography: { fontSize: 'base', fontWeight: 'medium', textTransform: 'none' },
      colors: { text: '#1f2937', textHover: '#3b82f6', textActive: '#2563eb', accent: '#3b82f6' },
    },
    centered: {
      preset: 'centered',
      layout: 'horizontal',
      height: 'large',
      maxWidth: 'container',
      background: { type: 'solid', color: '#ffffff', opacity: 1 },
      border: { enabled: true, position: 'bottom', color: '#e5e7eb' },
      shadow: { enabled: true, size: 'sm' },
      sticky: { enabled: true, shrinkOnScroll: true },
      animation: { enabled: true, itemHover: 'background', dropdownTransition: 'slide' },
      typography: { fontSize: 'base', fontWeight: 'medium', textTransform: 'uppercase', letterSpacing: 'wide' },
      colors: { text: '#374151', textHover: '#111827', textActive: '#000000', accent: '#3b82f6' },
    },
    minimal: {
      preset: 'minimal',
      layout: 'horizontal',
      height: 'compact',
      maxWidth: 'container',
      background: { type: 'transparent', opacity: 0 },
      border: { enabled: false },
      shadow: { enabled: false },
      sticky: { enabled: false },
      animation: { enabled: true, itemHover: 'underline', dropdownTransition: 'fade' },
      typography: { fontSize: 'sm', fontWeight: 'normal', textTransform: 'none' },
      colors: { text: '#6b7280', textHover: '#111827', textActive: '#000000', accent: '#000000' },
    },
    modern: {
      preset: 'modern',
      layout: 'horizontal',
      height: 'normal',
      maxWidth: 'container',
      background: { type: 'blur', color: '#ffffff', opacity: 0.8, blurIntensity: 20 },
      border: { enabled: true, position: 'bottom', color: 'rgba(255, 255, 255, 0.2)' },
      shadow: { enabled: true, size: 'lg' },
      sticky: { enabled: true },
      animation: { enabled: true, itemHover: 'glow', dropdownTransition: 'scale', duration: 300 },
      typography: { fontSize: 'base', fontWeight: 'medium', textTransform: 'none' },
      colors: { text: '#1f2937', textHover: '#3b82f6', textActive: '#2563eb', accent: '#3b82f6' },
    },
  };
  
  const presetStyle = presetStyles[preset.id] || presetStyles.default;
  headerStyle.value = { ...headerStyle.value, ...presetStyle };
  
  // 显示成功消息
  console.log(`已应用 ${preset.name}`);
};

// 获取预览样式
const getPreviewStyle = (preset: any) => {
  return {
    // 简化的预览样式
  };
};

// GraphQL
const GET_NAVIGATION_SETTINGS = `
  query GetNavigationSettings {
    navigationSettings {
      id
      key
      settings
    }
  }
`;

const SAVE_NAVIGATION_SETTINGS = `
  mutation SaveNavigationSettings($input: SaveSiteSettingsInput!) {
    saveNavigationSettings(input: $input) {
      id
      key
      settings
    }
  }
`;

// 加载设置
const loadSettings = async () => {
  try {
    const { $apollo } = useNuxtApp();
    const result = await $apollo.defaultClient.query({
      query: gql(GET_NAVIGATION_SETTINGS),
      fetchPolicy: 'network-only',
    });

    if (result.data?.navigationSettings?.settings) {
      const settings = result.data.navigationSettings.settings;
      
      if (settings.header?.style) {
        headerStyle.value = { ...headerStyle.value, ...settings.header.style };
        selectedPreset.value = settings.header.style.preset || 'default';
      }
      
      if (settings.announcement) {
        announcement.value = { ...announcement.value, ...settings.announcement };
      }
      
      if (settings.footer) {
        footerConfig.value = { ...footerConfig.value, ...settings.footer };
      }
      
      if (settings.mobile) {
        mobileConfig.value = { ...mobileConfig.value, ...settings.mobile };
      }
    }
  } catch (error) {
    console.error('加载设置失败:', error);
    alert('加载设置失败');
  }
};

// 保存设置
const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    
    const settings = {
      header: {
        style: headerStyle.value,
      },
      announcement: announcement.value,
      footer: footerConfig.value,
      mobile: mobileConfig.value,
    };

    await $apollo.defaultClient.mutate({
      mutation: gql(SAVE_NAVIGATION_SETTINGS),
      variables: {
        input: {
          settings,
        },
      },
    });

    alert('设置已保存');
  } catch (error) {
    console.error('保存失败:', error);
    alert('保存失败');
  } finally {
    saving.value = false;
  }
};

// 重置为默认
const resetToDefault = () => {
  if (confirm('确定要重置为默认设置吗？')) {
    loadSettings();
    alert('已重置为默认设置');
  }
};

// 预览更改
const previewChanges = () => {
  window.open('/', '_blank');
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped>
.navigation-style-page {
  padding: 24px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}

.content-wrapper {
  max-width: 1200px;
}

.config-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.config-section h2 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

.section-desc {
  color: #6b7280;
  margin-bottom: 20px;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-top: 20px;
}

.preset-card {
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.preset-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.1);
}

.preset-card.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.preset-preview {
  margin-bottom: 12px;
  border-radius: 4px;
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f3f4f6;
  font-size: 12px;
}

.preview-nav {
  display: flex;
  gap: 12px;
}

.preset-info h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.preset-info p {
  font-size: 14px;
  color: #6b7280;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 20px;
}

.config-group {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
}

.config-group h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.form-field {
  margin-bottom: 16px;
}

.form-field:last-child {
  margin-bottom: 0;
}

.form-field label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 6px;
  color: #374151;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.form-field input[type="text"],
.form-field input[type="number"],
.form-field select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.form-field input[type="color"] {
  width: 60px;
  height: 36px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
}

.form-field input[type="range"] {
  width: calc(100% - 60px);
  margin-right: 8px;
}

.form-field .value {
  display: inline-block;
  min-width: 50px;
  font-size: 14px;
  color: #6b7280;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background: #f9fafb;
}
</style>
