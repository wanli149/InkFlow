<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">{{ module?.id ? '编辑模块' : '添加模块' }}</h2>
        <button @click="$emit('close')" class="btn-close">
          <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">模块类型 *</label>
          <select v-model="formData.type" class="form-select">
            <option value="hero">Hero 横幅</option>
            <option value="featured-posts">精选文章</option>
            <option value="latest-posts">最新文章</option>
            <option value="carousel">轮播图</option>
            <option value="cta">行动号召</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">排序 *</label>
          <input v-model.number="formData.order" type="number" class="form-input" min="1" required />
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="formData.enabled" />
            <span>启用此模块</span>
          </label>
        </div>

        <div class="form-group">
          <label class="form-label">配置 (JSON)</label>
          <textarea v-model="configJson" class="form-textarea" rows="8" placeholder='{"title": "标题", ...}'></textarea>
          <p v-if="configError" class="error-text">{{ configError }}</p>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="$emit('close')" class="btn btn-secondary">取消</button>
        <button @click="handleSave" class="btn btn-primary">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  module: any;
}>();

const emit = defineEmits<{
  close: [];
  save: [module: any];
}>();

const formData = ref({
  id: '',
  type: 'hero',
  enabled: true,
  order: 1,
  config: {},
});

const configJson = ref('{}');
const configError = ref('');

watch(() => props.module, (newModule) => {
  if (newModule) {
    formData.value = { ...newModule };
    configJson.value = JSON.stringify(newModule.config || {}, null, 2);
  }
}, { immediate: true });

const handleSave = () => {
  try {
    formData.value.config = JSON.parse(configJson.value);
    configError.value = '';
    emit('save', { ...formData.value });
  } catch (error) {
    configError.value = '配置 JSON 格式错误';
  }
};
</script>

<style scoped lang="scss">
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  
  .modal-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0;
  }
  
  .btn-close {
    display: flex;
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
      width: 1.25rem;
      height: 1.25rem;
    }
    
    &:hover {
      background: #edf2f7;
      color: #2d3748;
    }
  }
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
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
  font-family: inherit;
  
  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
}

.form-textarea {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  resize: vertical;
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

.error-text {
  color: #e53e3e;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.btn {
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
    
    &:hover {
      background: #2c5282;
    }
  }
  
  &.btn-secondary {
    background: #edf2f7;
    color: #2d3748;
    
    &:hover {
      background: #e2e8f0;
    }
  }
}
</style>
