<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">{{ column?.id ? '编辑页脚列' : '添加页脚列' }}</h2>
        <button @click="$emit('close')" class="btn-close">
          <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">标题 *</label>
          <input v-model="formData.title" type="text" class="form-input" placeholder="列标题" required />
        </div>

        <div class="form-group">
          <label class="form-label">类型</label>
          <select v-model="formData.type" class="form-select">
            <option value="links">链接列表</option>
            <option value="friend-links">友情链接</option>
            <option value="qrcode">二维码</option>
            <option value="custom">自定义</option>
          </select>
        </div>

        <div v-if="formData.type !== 'friend-links'" class="form-group">
          <label class="form-label">列宽度</label>
          <select v-model="formData.width" class="form-select">
            <option value="auto">自动</option>
            <option value="sm">小</option>
            <option value="md">中</option>
            <option value="lg">大</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">排序</label>
          <input v-model.number="formData.order" type="number" class="form-input" min="1" />
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="formData.visible" />
            <span>显示此列</span>
          </label>
        </div>

        <!-- 链接列表 -->
        <div v-if="formData.type === 'links'" class="links-section">
          <div class="section-header">
            <h3 class="section-title">链接列表</h3>
            <button @click="addLink" class="btn btn-sm btn-primary">
              <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              添加链接
            </button>
          </div>

          <div class="links-list">
            <div v-for="(link, index) in formData.links" :key="link.id" class="link-item">
              <div class="link-fields">
                <input v-model="link.label" type="text" class="form-input" placeholder="链接名称" />
                <input v-model="link.url" type="text" class="form-input" placeholder="链接地址" />
                <select v-model="link.target" class="form-select">
                  <option value="_self">当前窗口</option>
                  <option value="_blank">新窗口</option>
                </select>
              </div>
              <button @click="removeLink(index)" class="btn-icon btn-danger">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- 二维码配置 -->
        <div v-if="formData.type === 'qrcode'" class="qrcode-section">
          <div class="form-group">
            <label class="form-label">二维码图片地址 *</label>
            <input v-model="formData.qrCode.image" type="text" class="form-input" placeholder="https://..." />
          </div>

          <div class="form-group">
            <label class="form-label">描述文字</label>
            <input v-model="formData.qrCode.description" type="text" class="form-input" placeholder="扫码关注" />
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.qrCode.enlargeable" />
              <span>允许点击放大</span>
            </label>
          </div>

          <div v-if="formData.qrCode.image" class="qrcode-preview">
            <p class="preview-label">预览：</p>
            <img :src="formData.qrCode.image" alt="二维码预览" class="preview-image" />
          </div>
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
  column: any;
}>();

const emit = defineEmits<{
  close: [];
  save: [column: any];
}>();

const formData = ref({
  id: '',
  title: '',
  type: 'links',
  order: 1,
  visible: true,
  width: 'auto',
  links: [] as any[],
  qrCode: {
    image: '',
    description: '',
    enlargeable: true,
  },
});

watch(() => props.column, (newColumn) => {
  if (newColumn) {
    formData.value = {
      ...newColumn,
      links: newColumn.links ? [...newColumn.links] : [],
      qrCode: newColumn.qrCode || {
        image: '',
        description: '',
        enlargeable: true,
      },
      width: newColumn.width || 'auto',
    };
  }
}, { immediate: true });

const addLink = () => {
  formData.value.links.push({
    id: `link-${Date.now()}`,
    label: '',
    url: '',
    icon: null,
    target: '_self',
    order: formData.value.links.length + 1,
    visible: true,
  });
};

const removeLink = (index: number) => {
  formData.value.links.splice(index, 1);
};

const handleSave = () => {
  if (!formData.value.title) {
    alert('请输入标题');
    return;
  }

  if (formData.value.type === 'qrcode' && !formData.value.qrCode.image) {
    alert('请输入二维码图片地址');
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

.links-section,
.qrcode-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.qrcode-preview {
  margin-top: 1rem;
  padding: 1rem;
  background: #f7fafc;
  border-radius: 8px;
  text-align: center;
  
  .preview-label {
    font-size: 0.875rem;
    color: #718096;
    margin-bottom: 0.75rem;
  }
  
  .preview-image {
    width: 120px;
    height: 120px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  
  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #2d3748;
    margin: 0;
  }
}

.links-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.link-item {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.link-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  
  .icon {
    width: 1rem;
    height: 1rem;
  }
  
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
  
  &.btn-sm {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
  }
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #718096;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  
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
