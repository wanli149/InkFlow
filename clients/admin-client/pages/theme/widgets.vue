<template>
  <div class="widget-settings">
    <div class="page-header">
      <h1 class="page-title">Widget 管理</h1>
      <p class="page-description">配置侧边栏 Widget 组件</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <div class="sidebar-settings">
        <h2 class="section-title">侧边栏设置</h2>
        <div class="settings-form">
          <label class="checkbox-label">
            <input type="checkbox" v-model="sidebarEnabled" />
            <span>启用侧边栏</span>
          </label>
          <div class="form-group">
            <label class="form-label">侧边栏位置</label>
            <select v-model="sidebarPosition" class="form-select">
              <option value="left">左侧</option>
              <option value="right">右侧</option>
            </select>
          </div>
        </div>
      </div>

      <div class="widgets-list">
        <div class="list-header">
          <h2 class="section-title">Widget 列表</h2>
          <button @click="addWidget" class="btn btn-primary">
            <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加 Widget
          </button>
        </div>

        <div class="widgets-grid">
          <div 
            v-for="(widget, index) in widgets" 
            :key="widget.id"
            class="widget-card"
            :class="{ 'is-disabled': !widget.enabled }"
          >
            <div class="widget-header">
              <div class="widget-info">
                <h3 class="widget-title">{{ getWidgetLabel(widget.type) }}</h3>
                <span class="widget-type-badge">{{ widget.type }}</span>
              </div>
              <div class="widget-actions">
                <button @click="toggleWidget(widget)" class="btn-icon">
                  <svg v-if="widget.enabled" class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <svg v-else class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button @click="deleteWidget(index)" class="btn-icon btn-danger">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="widget-config">
              <div class="config-item">
                <span class="config-label">排序:</span>
                <span class="config-value">{{ widget.order }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="actions-bar">
        <button @click="saveSettings" :disabled="saving" class="btn btn-primary btn-lg">
          <span v-if="!saving">保存设置</span>
          <span v-else>保存中...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

const loading = ref(true);
const saving = ref(false);
const sidebarEnabled = ref(true);
const sidebarPosition = ref('right');
const widgets = ref<any[]>([]);

const GET_WIDGET_SETTINGS = gql`
  query GetWidgetSettings {
    widgetSettings {
      id
      key
      settings
    }
  }
`;

const SAVE_WIDGET_SETTINGS = gql`
  mutation SaveWidgetSettings($input: SaveSiteSettingsInput!) {
    saveWidgetSettings(input: $input) {
      id
      key
      settings
    }
  }
`;

const loadSettings = async () => {
  loading.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const result = await ($apollo as any).defaultClient.query({
      query: GET_WIDGET_SETTINGS,
      fetchPolicy: 'network-only',
    });

    if (result.data?.widgetSettings?.settings) {
      const settings = result.data.widgetSettings.settings;
      sidebarEnabled.value = settings.sidebar?.enabled !== false;
      sidebarPosition.value = settings.sidebar?.position || 'right';
      widgets.value = settings.sidebar?.widgets || [];
    }
  } catch (error: any) {
    console.error('加载 Widget 设置失败:', error);
    alert('加载 Widget 设置失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    
    await ($apollo as any).defaultClient.mutate({
      mutation: SAVE_WIDGET_SETTINGS,
      variables: {
        input: {
          settings: {
            sidebar: {
              enabled: sidebarEnabled.value,
              position: sidebarPosition.value,
              widgets: widgets.value,
            },
          },
        },
      },
    });

    alert('Widget 设置保存成功！');
  } catch (error: any) {
    console.error('保存 Widget 设置失败:', error);
    alert('保存 Widget 设置失败: ' + error.message);
  } finally {
    saving.value = false;
  }
};

const addWidget = () => {
  const newWidget = {
    id: `widget-${Date.now()}`,
    type: 'search',
    enabled: true,
    order: widgets.value.length + 1,
    config: {},
  };
  widgets.value.push(newWidget);
};

const deleteWidget = (index: number) => {
  if (confirm('确定要删除这个 Widget 吗？')) {
    widgets.value.splice(index, 1);
  }
};

const toggleWidget = (widget: any) => {
  widget.enabled = !widget.enabled;
};

const getWidgetLabel = (type: string) => {
  const labels: Record<string, string> = {
    search: '搜索框',
    'author-card': '作者卡片',
    'hot-posts': '热门文章',
    'recent-posts': '最新文章',
    categories: '分类列表',
    'tag-cloud': '标签云',
    ad: '广告位',
  };
  return labels[type] || type;
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped lang="scss">
.widget-settings {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
  
  .page-title {
    font-size: 2rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0 0 0.5rem;
  }
  
  .page-description {
    color: #718096;
    margin: 0;
  }
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  
  .spinner {
    width: 3rem;
    height: 3rem;
    border: 3px solid #e2e8f0;
    border-top-color: #3182ce;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  
  p {
    margin-top: 1rem;
    color: #718096;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.settings-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.widgets-list {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  .section-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0;
  }
}

.widgets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.widget-card {
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s;
  
  &.is-disabled {
    opacity: 0.6;
  }
  
  &:hover {
    border-color: #cbd5e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.widget-info {
  flex: 1;
  
  .widget-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #2d3748;
    margin: 0 0 0.5rem;
  }
  
  .widget-type-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #edf2f7;
    color: #4a5568;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  }
}

.widget-actions {
  display: flex;
  gap: 0.25rem;
}

.widget-config {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.config-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  
  .config-label {
    color: #718096;
  }
  
  .config-value {
    color: #2d3748;
    font-weight: 500;
  }
}

.actions-bar {
  display: flex;
  justify-content: flex-end;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  .icon {
    width: 1.125rem;
    height: 1.125rem;
  }
  
  &.btn-primary {
    background: #3182ce;
    color: white;
    
    &:hover:not(:disabled) {
      background: #2c5282;
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
  
  &.btn-lg {
    padding: 0.875rem 2rem;
    font-size: 1rem;
  }
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #718096;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  
  .icon {
    width: 1.125rem;
    height: 1.125rem;
  }
  
  &:hover {
    background: #edf2f7;
    color: #2d3748;
  }
  
  &.btn-danger {
    &:hover {
      background: #fed7d7;
      color: #c53030;
    }
  }
}

.sidebar-settings {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 400px;
}

.form-group {
  .form-label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    color: #2d3748;
    margin-bottom: 0.5rem;
  }
  
  .form-select {
    width: 100%;
    padding: 0.625rem 0.875rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.9375rem;
    color: #2d3748;
    transition: all 0.2s;
    
    &:focus {
      outline: none;
      border-color: #3182ce;
      box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
    }
  }
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  
  input[type="checkbox"] {
    width: 1.25rem;
    height: 1.25rem;
    cursor: pointer;
  }
  
  span {
    font-size: 0.9375rem;
    color: #2d3748;
  }
}
</style>
