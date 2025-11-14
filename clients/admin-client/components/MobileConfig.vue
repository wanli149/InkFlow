<template>
  <div class="mobile-config">
    <div class="config-section">
      <h3 class="section-title">移动端配置</h3>
      <p class="section-desc">配置移动端导航的显示和行为</p>
      
      <div class="form-field">
        <label>菜单样式</label>
        <select v-model="localConfig.menuStyle">
          <option value="slide">侧滑</option>
          <option value="overlay">覆盖</option>
          <option value="push">推动</option>
          <option value="bottom-sheet">底部抽屉</option>
        </select>
      </div>

      <div class="form-field">
        <label>汉堡图标样式</label>
        <select v-model="localConfig.hamburgerStyle">
          <option value="default">默认</option>
          <option value="arrow">箭头</option>
          <option value="cross">叉号</option>
          <option value="minimal">极简</option>
        </select>
      </div>

      <div class="form-field">
        <label class="checkbox-label">
          <input v-model="localConfig.showSearch" type="checkbox" />
          显示搜索
        </label>
      </div>

      <div class="form-field">
        <label class="checkbox-label">
          <input v-model="localConfig.showSocialMedia" type="checkbox" />
          显示社交媒体
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: any;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: any];
}>();

const localConfig = computed({
  get: () => props.modelValue || {
    menuStyle: 'slide',
    hamburgerStyle: 'default',
    showSearch: true,
    showSocialMedia: true,
  },
  set: (value) => emit('update:modelValue', value),
});
</script>

<style scoped lang="scss">
.mobile-config {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.config-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
}

.section-desc {
  color: #718096;
  margin: 0 0 1.5rem;
}

.form-field {
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: #2d3748;
  }
  
  select {
    width: 100%;
    padding: 0.625rem 0.875rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.9375rem;
    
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
}
</style>
