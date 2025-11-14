<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">{{ item?.id ? '编辑导航项' : '添加导航项' }}</h2>
        <button @click="$emit('close')" class="btn-close">
          <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">类型</label>
          <select v-model="formData.type" class="form-select">
            <option value="link">链接</option>
            <option value="dropdown">下拉菜单</option>
            <option value="pages">动态页面</option>
            <option value="external">外部链接</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">标签 *</label>
          <input v-model="formData.label" type="text" class="form-input" placeholder="导航项名称" required />
        </div>

        <div v-if="formData.type !== 'pages'" class="form-group">
          <label class="form-label">链接 *</label>
          <input v-model="formData.url" type="text" class="form-input" placeholder="/path 或 https://..." required />
        </div>

        <div v-if="formData.type === 'external'" class="form-group">
          <label class="form-label">打开方式</label>
          <select v-model="formData.target" class="form-select">
            <option value="_self">当前窗口</option>
            <option value="_blank">新窗口</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">排序</label>
          <input v-model.number="formData.order" type="number" class="form-input" min="1" />
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="formData.visible" />
            <span>显示此导航项</span>
          </label>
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
  item: any;
  isHeader: boolean;
}>();

const emit = defineEmits<{
  close: [];
  save: [item: any];
}>();

const formData = ref({
  id: '',
  type: 'link',
  label: '',
  url: '',
  icon: null,
  target: '_self',
  order: 1,
  visible: true,
});

watch(() => props.item, (newItem) => {
  if (newItem) {
    formData.value = { ...newItem };
  }
}, { immediate: true });

const handleSave = () => {
  if (!formData.value.label) {
    alert('请输入标签');
    return;
  }

  if (formData.value.type !== 'pages' && !formData.value.url) {
    alert('请输入链接');
    return;
  }

  emit('save', { ...formData.value });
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
  max-width: 500px;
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
