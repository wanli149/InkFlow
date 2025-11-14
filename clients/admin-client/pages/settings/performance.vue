<template>
  <div class="performance-settings">
    <div class="page-header">
      <h1 class="page-title">性能监控</h1>
      <p class="page-description">配置网站性能监控和数据收集</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <div v-else class="settings-container">
      <div class="settings-section">
        <h2 class="section-title">性能监控</h2>
        
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="settings.enabled" />
            <span>启用性能监控</span>
          </label>
        </div>

        <div v-if="settings.enabled" class="subsection">
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="settings.collectWebVitals" />
              <span>收集 Web Vitals 指标</span>
            </label>
            <p class="form-hint">包括 LCP、FID、CLS 等核心性能指标</p>
          </div>

          <div class="form-group">
            <label class="form-label">上报端点 URL</label>
            <input type="url" v-model="settings.reportEndpoint" class="form-input" placeholder="https://..." />
            <p class="form-hint">性能数据将发送到此端点</p>
          </div>

          <div class="form-group">
            <label class="form-label">采样率 (0-1)</label>
            <input type="number" v-model.number="settings.sampleRate" class="form-input" min="0" max="1" step="0.1" />
            <p class="form-hint">设置为 0.1 表示 10% 的用户会上报数据</p>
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
  collectWebVitals: true,
  reportEndpoint: '',
  sampleRate: 0.1,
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
.performance-settings {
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

.form-group {
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.form-input {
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

.form-hint {
  font-size: 0.8125rem;
  color: #718096;
  margin-top: 0.5rem;
  margin-bottom: 0;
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
