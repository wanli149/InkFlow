<template>
  <div class="navigation-settings">
    <div class="page-header">
      <h1 class="page-title">导航管理</h1>
      <p class="page-description">配置网站的导航、样式和布局</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <!-- 标签页导航 -->
      <div class="tabs-nav">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-button"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <component :is="tab.icon" class="tab-icon" />
          {{ tab.label }}
        </button>
      </div>

      <!-- 标签页内容 -->
      <div class="tab-content">
      <!-- 标签页 1: 导航项配置 -->
      <div v-show="activeTab === 'items'" class="tab-pane">
        <!-- 头部导航配置 -->
        <div class="settings-section">
        <div class="section-header">
          <h2 class="section-title">头部导航</h2>
          <button @click="addHeaderItem" class="btn btn-primary">
            <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加导航项
          </button>
        </div>

        <div class="nav-items">
          <div 
            v-for="(item, index) in headerItems" 
            :key="item.id"
            class="nav-item"
            :class="{ 'is-hidden': !item.visible }"
          >
            <div class="item-header">
              <div class="item-drag-handle">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16" />
                </svg>
              </div>
              <div class="item-info">
                <span class="item-label">{{ item.label || '未命名' }}</span>
                <span class="item-type-badge">{{ getTypeLabel(item.type) }}</span>
              </div>
              <div class="item-actions">
                <button @click="toggleItemVisibility(item)" class="btn-icon" :title="item.visible ? '隐藏' : '显示'">
                  <svg v-if="item.visible" class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                </button>
                <button @click="editHeaderItem(index)" class="btn-icon" title="编辑">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button @click="deleteHeaderItem(index)" class="btn-icon btn-danger" title="删除">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 页脚导航配置 -->
      <div class="settings-section">
        <div class="section-header">
          <h2 class="section-title">页脚导航</h2>
          <button @click="addFooterColumn" class="btn btn-primary">
            <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加列
          </button>
        </div>

        <div class="footer-columns-grid">
          <div 
            v-for="(column, index) in footerColumns" 
            :key="column.id"
            class="footer-column-card"
            :class="{ 'is-hidden': !column.visible }"
          >
            <div class="column-header">
              <h3 class="column-title">{{ column.title || '未命名列' }}</h3>
              <div class="column-actions">
                <button @click="toggleColumnVisibility(column)" class="btn-icon" :title="column.visible ? '隐藏' : '显示'">
                  <svg v-if="column.visible" class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                </button>
                <button @click="editFooterColumn(index)" class="btn-icon" title="编辑">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button @click="deleteFooterColumn(index)" class="btn-icon btn-danger" title="删除">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="column-type">
              <span class="type-badge">{{ getColumnTypeLabel(column.type) }}</span>
            </div>
            <div v-if="column.type === 'links' && column.links" class="column-links">
              <div v-for="link in column.links.slice(0, 3)" :key="link.id" class="link-preview">
                {{ link.label }}
              </div>
              <div v-if="column.links.length > 3" class="link-more">
                +{{ column.links.length - 3 }} 更多
              </div>
            </div>
          </div>
        </div>

        <!-- 页脚选项 -->
        <div class="footer-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="footerSettings.showSocialMedia" />
            <span>显示社交媒体链接</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="footerSettings.showFriendLinks" />
            <span>显示友情链接</span>
          </label>
        </div>
      </div>
      </div>

      <!-- 标签页 2: 样式配置 -->
      <div v-show="activeTab === 'style'" class="tab-pane">
        <NavigationStyleConfig
          v-model:header-style="headerStyle"
          v-model:announcement="announcement"
          v-model:footer-config="footerStyleConfig"
        />
      </div>

      <!-- 标签页 3: 移动端配置 -->
      <div v-show="activeTab === 'mobile'" class="tab-pane">
        <MobileConfig v-model="mobileConfig" />
      </div>
      </div>

      <!-- 保存按钮 -->
      <div class="actions-bar">
        <button @click="saveSettings" :disabled="saving" class="btn btn-primary btn-lg">
          <span v-if="!saving">保存设置</span>
          <span v-else>保存中...</span>
        </button>
      </div>
    </div>

    <!-- 编辑导航项弹窗 -->
    <NavItemModal
      v-if="showItemModal"
      :item="editingItem"
      :is-header="isEditingHeader"
      @close="closeItemModal"
      @save="saveItem"
    />

    <!-- 编辑页脚列弹窗 -->
    <FooterColumnModal
      v-if="showColumnModal"
      :column="editingColumn"
      @close="closeColumnModal"
      @save="saveColumn"
    />
  </div>
</template>

<script setup lang="ts">
import { gql } from '@apollo/client/core';
import NavigationStyleConfig from '~/components/NavigationStyleConfig.vue';
import MobileConfig from '~/components/MobileConfig.vue';

// 标签页配置
const tabs = [
  { id: 'items', label: '导航项', icon: 'svg' },
  { id: 'style', label: '样式配置', icon: 'svg' },
  { id: 'mobile', label: '移动端', icon: 'svg' },
];

const activeTab = ref('items');

// 数据状态
const loading = ref(true);
const saving = ref(false);
const headerItems = ref<any[]>([]);
const footerColumns = ref<any[]>([]);
const footerSettings = ref({
  showSocialMedia: true,
  showFriendLinks: true,
});

// 样式配置
const headerStyle = ref<any>({});
const announcement = ref<any>({});
const footerStyleConfig = ref<any>({});
const mobileConfig = ref<any>({});

// 弹窗状态
const showItemModal = ref(false);
const showColumnModal = ref(false);
const editingItem = ref<any>(null);
const editingColumn = ref<any>(null);
const editingIndex = ref(-1);
const isEditingHeader = ref(true);

// GraphQL 查询
const GET_NAVIGATION_SETTINGS = gql`
  query GetNavigationSettings {
    navigationSettings {
      id
      key
      settings
    }
  }
`;

const SAVE_NAVIGATION_SETTINGS = gql`
  mutation SaveNavigationSettings($input: SaveSiteSettingsInput!) {
    saveNavigationSettings(input: $input) {
      id
      key
      settings
    }
  }
`;

// 加载导航设置
const loadSettings = async () => {
  loading.value = true;
  try {
    const { $apollo } = useNuxtApp();
    const result = await ($apollo as any).defaultClient.query({
      query: GET_NAVIGATION_SETTINGS,
      fetchPolicy: 'network-only',
    });

    if (result.data?.navigationSettings?.settings) {
      const settings = result.data.navigationSettings.settings;
      headerItems.value = settings.header?.items || [];
      headerStyle.value = settings.header?.style || {};
      announcement.value = settings.announcement || {};
      footerColumns.value = settings.footer?.columns || [];
      footerSettings.value = {
        showSocialMedia: settings.footer?.showSocialMedia !== false,
        showFriendLinks: settings.footer?.showFriendLinks !== false,
      };
      footerStyleConfig.value = {
        layout: settings.footer?.layout || 'multi-column',
        style: settings.footer?.style || {},
        showCopyright: settings.footer?.showCopyright !== false,
        showBeian: settings.footer?.showBeian !== false,
      };
      mobileConfig.value = settings.mobile || {};
    }
  } catch (error: any) {
    console.error('加载导航设置失败:', error);
    alert('加载导航设置失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

// 保存设置
const saveSettings = async () => {
  saving.value = true;
  try {
    const { $apollo } = useNuxtApp();
    
    const settings = {
      header: {
        items: headerItems.value,
        style: headerStyle.value,
      },
      announcement: announcement.value,
      footer: {
        columns: footerColumns.value,
        layout: footerStyleConfig.value.layout,
        style: footerStyleConfig.value.style,
        showSocialMedia: footerSettings.value.showSocialMedia,
        showFriendLinks: footerSettings.value.showFriendLinks,
        showCopyright: footerStyleConfig.value.showCopyright,
        showBeian: footerStyleConfig.value.showBeian,
      },
      mobile: mobileConfig.value,
    };

    await ($apollo as any).defaultClient.mutate({
      mutation: SAVE_NAVIGATION_SETTINGS,
      variables: {
        input: {
          settings,
        },
      },
    });

    alert('导航设置保存成功！');
  } catch (error: any) {
    console.error('保存导航设置失败:', error);
    alert('保存导航设置失败: ' + error.message);
  } finally {
    saving.value = false;
  }
};

// 头部导航操作
const addHeaderItem = () => {
  editingItem.value = {
    id: `nav-${Date.now()}`,
    type: 'link',
    label: '',
    url: '',
    icon: null,
    target: '_self',
    order: headerItems.value.length + 1,
    visible: true,
  };
  editingIndex.value = -1;
  isEditingHeader.value = true;
  showItemModal.value = true;
};

const editHeaderItem = (index: number) => {
  editingItem.value = { ...headerItems.value[index] };
  editingIndex.value = index;
  isEditingHeader.value = true;
  showItemModal.value = true;
};

const deleteHeaderItem = (index: number) => {
  if (confirm('确定要删除这个导航项吗？')) {
    headerItems.value.splice(index, 1);
  }
};

const toggleItemVisibility = (item: any) => {
  item.visible = !item.visible;
};

// 页脚列操作
const addFooterColumn = () => {
  editingColumn.value = {
    id: `footer-${Date.now()}`,
    title: '',
    type: 'links',
    order: footerColumns.value.length + 1,
    visible: true,
    links: [],
  };
  editingIndex.value = -1;
  showColumnModal.value = true;
};

const editFooterColumn = (index: number) => {
  editingColumn.value = { ...footerColumns.value[index] };
  editingIndex.value = index;
  showColumnModal.value = true;
};

const deleteFooterColumn = (index: number) => {
  if (confirm('确定要删除这一列吗？')) {
    footerColumns.value.splice(index, 1);
  }
};

const toggleColumnVisibility = (column: any) => {
  column.visible = !column.visible;
};

// 弹窗操作
const closeItemModal = () => {
  showItemModal.value = false;
  editingItem.value = null;
  editingIndex.value = -1;
};

const saveItem = (item: any) => {
  if (editingIndex.value >= 0) {
    headerItems.value[editingIndex.value] = item;
  } else {
    headerItems.value.push(item);
  }
  closeItemModal();
};

const closeColumnModal = () => {
  showColumnModal.value = false;
  editingColumn.value = null;
  editingIndex.value = -1;
};

const saveColumn = (column: any) => {
  if (editingIndex.value >= 0) {
    footerColumns.value[editingIndex.value] = column;
  } else {
    footerColumns.value.push(column);
  }
  closeColumnModal();
};

// 辅助函数
const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    link: '链接',
    dropdown: '下拉菜单',
    pages: '动态页面',
    external: '外部链接',
  };
  return labels[type] || type;
};

const getColumnTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    links: '链接列表',
    'friend-links': '友情链接',
    custom: '自定义',
  };
  return labels[type] || type;
};

// 初始化
onMounted(() => {
  loadSettings();
});
</script>

<style scoped lang="scss">
.navigation-settings {
  padding: 2rem;
  max-width: 1200px;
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

.tabs-nav {
  display: flex;
  gap: 0.5rem;
  background: white;
  padding: 0.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.tab-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.5rem;
  border: none;
  background: transparent;
  color: #718096;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  .tab-icon {
    width: 1.25rem;
    height: 1.25rem;
  }
  
  &:hover {
    background: #f7fafc;
    color: #2d3748;
  }
  
  &.active {
    background: #3182ce;
    color: white;
  }
}

.tab-content {
  min-height: 400px;
}

.tab-pane {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.settings-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  
  .section-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0;
  }
}

.nav-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.nav-item {
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  transition: all 0.2s;
  
  &.is-hidden {
    opacity: 0.5;
  }
  
  &:hover {
    border-color: #cbd5e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
}

.item-header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.item-drag-handle {
  cursor: move;
  color: #a0aec0;
  
  .icon {
    width: 1.25rem;
    height: 1.25rem;
  }
}

.item-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  
  .item-label {
    font-weight: 500;
    color: #2d3748;
  }
  
  .item-type-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #edf2f7;
    color: #4a5568;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  }
}

.item-actions {
  display: flex;
  gap: 0.5rem;
}

.footer-columns-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.footer-column-card {
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s;
  
  &.is-hidden {
    opacity: 0.5;
  }
  
  &:hover {
    border-color: #cbd5e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
  
  .column-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #2d3748;
    margin: 0;
  }
  
  .column-actions {
    display: flex;
    gap: 0.25rem;
  }
}

.column-type {
  margin-bottom: 1rem;
  
  .type-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #edf2f7;
    color: #4a5568;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
  }
}

.column-links {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  .link-preview {
    font-size: 0.875rem;
    color: #4a5568;
    padding: 0.25rem 0;
  }
  
  .link-more {
    font-size: 0.875rem;
    color: #718096;
    font-style: italic;
  }
}

.footer-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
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

.actions-bar {
  display: flex;
  justify-content: flex-end;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

// 按钮样式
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
