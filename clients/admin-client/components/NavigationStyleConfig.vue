<template>
  <div class="navigation-style-config">
    <!-- 样式预设 -->
    <div class="config-section">
      <h3 class="section-title">样式预设</h3>
      <p class="section-desc">选择一个预设样式快速开始</p>
      
      <div class="preset-grid">
        <div
          v-for="preset in stylePresets"
          :key="preset.id"
          class="preset-card"
          :class="{ active: selectedPreset === preset.id }"
          @click="applyPreset(preset)"
        >
          <div class="preset-info">
            <h4>{{ preset.name }}</h4>
            <p>{{ preset.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 公告栏配置 -->
    <div class="config-section">
      <h3 class="section-title">公告栏</h3>
      
      <div class="form-field">
        <label class="checkbox-label">
          <input v-model="localAnnouncement.enabled" type="checkbox" />
          启用公告栏
        </label>
      </div>

      <template v-if="localAnnouncement.enabled">
        <div class="form-field">
          <label>公告内容</label>
          <input v-model="localAnnouncement.content" type="text" placeholder="输入公告内容" />
        </div>

        <div class="form-field">
          <label>链接地址（可选）</label>
          <input v-model="localAnnouncement.link" type="text" placeholder="https://..." />
        </div>

        <div class="form-field">
          <label class="checkbox-label">
            <input v-model="localAnnouncement.dismissible" type="checkbox" />
            允许关闭
          </label>
        </div>
      </template>
    </div>

    <!-- 页脚样式配置 -->
    <div class="config-section">
      <h3 class="section-title">页脚样式</h3>
      
      <div class="form-field">
        <label>布局模式</label>
        <select v-model="localFooterConfig.layout">
          <option value="multi-column">多列布局</option>
          <option value="centered">居中布局</option>
          <option value="minimal">极简布局</option>
          <option value="split">分离布局</option>
        </select>
      </div>

      <div class="form-field">
        <label class="checkbox-label">
          <input v-model="localFooterConfig.showCopyright" type="checkbox" />
          显示版权信息
        </label>
      </div>

      <div class="form-field">
        <label class="checkbox-label">
          <input v-model="localFooterConfig.showBeian" type="checkbox" />
          显示备案信息
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  headerStyle: any;
  announcement: any;
  footerConfig: any;
}>();

const emit = defineEmits<{
  'update:headerStyle': [value: any];
  'update:announcement': [value: any];
  'update:footerConfig': [value: any];
}>();

const stylePresets = [
  { id: 'default', name: '默认样式', description: '经典的导航栏样式' },
  { id: 'centered', name: '居中样式', description: 'Logo 和导航项居中对齐' },
  { id: 'minimal', name: '极简样式', description: '极简设计，突出内容' },
  { id: 'modern', name: '现代样式', description: '毛玻璃效果，科技感十足' },
];

const selectedPreset = ref('default');

const localAnnouncement = computed({
  get: () => props.announcement,
  set: (value) => emit('update:announcement', value),
});

const localFooterConfig = computed({
  get: () => props.footerConfig,
  set: (value) => emit('update:footerConfig', value),
});

const applyPreset = (preset: any) => {
  selectedPreset.value = preset.id;
  console.log(`已应用 ${preset.name}`);
};
</script>

<style scoped lang="scss">
.navigation-style-config {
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

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.preset-card {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    border-color: #3182ce;
    box-shadow: 0 4px 6px rgba(49, 130, 206, 0.1);
  }
  
  &.active {
    border-color: #3182ce;
    background: #eff6ff;
  }
  
  h4 {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.5rem;
  }
  
  p {
    font-size: 0.875rem;
    color: #718096;
    margin: 0;
  }
}

.form-field {
  margin-bottom: 1.5rem;
  
  label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: #2d3748;
  }
  
  input[type="text"],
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
