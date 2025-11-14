<template>
  <div class="home-modules-settings">
    <div class="page-header">
      <h1 class="page-title">首页模块管理</h1>
      <p class="page-description">配置首页展示的内容模块和布局</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <div class="modules-list">
        <div class="list-header">
          <h2 class="section-title">首页模块</h2>
          <button @click="addModule" class="btn btn-primary">
            <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加模块
          </button>
        </div>

        <div class="modules-grid">
          <div 
            v-for="(module, index) in modules" 
            :key="module.id"
            class="module-card"
            :class="{ 'is-disabled': !module.enabled }"
          >
            <div class="module-header">
              <div class="module-info">
                <h3 class="module-title">{{ getModuleLabel(module.type) }}</h3>
                <span class="module-type-badge">{{ module.type }}</span>
              </div>
              <div class="module-actions">
                <button @click="toggleModule(module)" class="btn-icon" :title="module.enabled ? '禁用' : '启用'">
                  <svg v-if="module.enabled" class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <svg v-else class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button @click="editModule(index)" class="btn-icon" title="编辑">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button @click="deleteModule(index)" class="btn-icon btn-danger" title="删除">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="module-config">
              <div class="config-item">
                <span class="config-label">排序:</span>
                <span class="config-value">{{ module.order }}</span>
              </div>
              <div class="config-item">
                <span class="config-label">状态:</span>
                <span class="config-value" :class="module.enabled ? 'text-success' : 'text-muted'">
                  {{ module.enabled ? '启用' : '禁用' }}
                </span>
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

    <!-- 编辑模块弹窗 -->
    <ModuleModal
      v-if="showModuleModal"
      :module="editingModule"
      @close="closeModuleModal"
      @save="saveModule"
    />
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';

const loading = ref(true);
const saving = ref(false);
const modules = ref<any[]>([]);

const showModuleModal = ref(false);
const editingModule = ref<any>(null);
const editingIndex = ref(-1);

const GET_HOME_MODULES = gql`
  query GetHomeModules {
    homeModulesSettings {
      id
      key
      settings
    }
  }
`;

const SAVE_HOME_MODULES = gql`
  mutation SaveHomeModules($input: SaveSiteSettingsInput!) {
    saveHomeModulesSettings(input: $input) {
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
      query: GET_HOME_MODULES,
      fetchPolicy: 'network-only',
    });

    if (result.data?.homeModulesSettings?.settings) {
      modules.value = result.data.homeModulesSettings.settings.modules || [];
    }
  } catch (error: any) {
    console.error('加载首页模块失败:', error);
    alert('加载首页模块失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    
    await ($apollo as any).defaultClient.mutate({
      mutation: SAVE_HOME_MODULES,
      variables: {
        input: {
          settings: {
            modules: modules.value,
          },
        },
      },
    });

    alert('首页模块保存成功！');
  } catch (error: any) {
    console.error('保存首页模块失败:', error);
    alert('保存首页模块失败: ' + error.message);
  } finally {
    saving.value = false;
  }
};

const addModule = () => {
  editingModule.value = {
    id: `module-${Date.now()}`,
    type: 'hero',
    enabled: true,
    order: modules.value.length + 1,
    config: {},
  };
  editingIndex.value = -1;
  showModuleModal.value = true;
};

const editModule = (index: number) => {
  editingModule.value = { ...modules.value[index] };
  editingIndex.value = index;
  showModuleModal.value = true;
};

const deleteModule = (index: number) => {
  if (confirm('确定要删除这个模块吗？')) {
    modules.value.splice(index, 1);
  }
};

const toggleModule = (module: any) => {
  module.enabled = !module.enabled;
};

const closeModuleModal = () => {
  showModuleModal.value = false;
  editingModule.value = null;
  editingIndex.value = -1;
};

const saveModule = (module: any) => {
  if (editingIndex.value >= 0) {
    modules.value[editingIndex.value] = module;
  } else {
    modules.value.push(module);
  }
  closeModuleModal();
};

const getModuleLabel = (type: string) => {
  const labels: Record<string, string> = {
    hero: 'Hero 横幅',
    'featured-posts': '精选文章',
    'latest-posts': '最新文章',
    carousel: '轮播图',
    cta: '行动号召',
  };
  return labels[type] || type;
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped lang="scss">
.home-modules-settings {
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

.modules-list {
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

.modules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.module-card {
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

.module-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.module-info {
  flex: 1;
  
  .module-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #2d3748;
    margin: 0 0 0.5rem;
  }
  
  .module-type-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #edf2f7;
    color: #4a5568;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  }
}

.module-actions {
  display: flex;
  gap: 0.25rem;
}

.module-config {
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
    
    &.text-success {
      color: #38a169;
    }
    
    &.text-muted {
      color: #a0aec0;
    }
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
</style>
