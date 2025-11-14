<template>
  <div class="pwa-settings">
    <div class="page-header">
      <h1 class="page-title">PWA 设置</h1>
      <p class="page-description">配置渐进式 Web 应用功能</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <div class="settings-section">
        <h2 class="section-title">PWA 支持</h2>
        
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="settings.enabled" />
            <span>启用 PWA 功能</span>
          </label>
        </div>

        <div v-if="settings.enabled" class="subsection">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">应用名称</label>
              <input type="text" v-model="settings.name" class="form-input" maxlength="100" />
            </div>

            <div class="form-group">
              <label class="form-label">短名称</label>
              <input type="text" v-model="settings.shortName" class="form-input" maxlength="20" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">描述</label>
            <textarea v-model="settings.description" class="form-textarea" rows="3" maxlength="500"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">主题颜色</label>
              <input type="color" v-model="settings.themeColor" class="form-color" />
            </div>

            <div class="form-group">
              <label class="form-label">背景颜色</label>
              <input type="color" v-model="settings.backgroundColor" class="form-color" />
            </div>
          </div>

          <div class="form-group-inline">
            <label class="checkbox-label">
              <input type="checkbox" v-model="settings.offlineMode" />
              <span>离线模式</span>
            </label>
            
            <label class="checkbox-label">
              <input type="checkbox" v-model="settings.installPrompt" />
              <span>显示安装提示</span>
            </label>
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
definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'default',
});

const loading = ref(true);
const saving = ref(false);

const settings = ref({
  enabled: false,
  name: 'InkFlow 博客',
  shortName: 'InkFlow',
  description: '现代化的博客系统',
  themeColor: '#3A5F5B',
  backgroundColor: '#F8F7F2',
  offlineMode: true,
  installPrompt: true,
});

onMounted(() => {
  // TODO: 从 API 加载设置
  loading.value = false;
});

const saveSettings = async () => {
  saving.value = true;
  try {
    // TODO: 保存到 API
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert('设置保存成功！');
  } catch (error: any) {
    alert('保存失败: ' + error.message);
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped lang="scss">
.pwa-settings {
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

.settings-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 1.5rem;
}

.subsection {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-group-inline {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.form-input,
.form-select,
.form-textarea {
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

.form-color {
  width: 100px;
  height: 40px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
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
</style>
