<template>
  <div class="notification-settings">
    <div class="settings-header">
      <h3 class="settings-title">邮件通知设置</h3>
      <p class="settings-description">选择您希望接收的通知类型</p>
    </div>

    <div class="settings-list">
      <div
        v-for="setting in settings"
        :key="setting.key"
        class="setting-item"
      >
        <div class="setting-info">
          <div class="setting-icon" :class="`icon-${setting.key}`">
            <component :is="setting.icon" />
          </div>
          <div class="setting-content">
            <div class="setting-name">{{ setting.name }}</div>
            <div class="setting-desc">{{ setting.description }}</div>
          </div>
        </div>
        <label class="toggle-switch">
          <input
            type="checkbox"
            :checked="localSettings[setting.key]"
            @change="handleToggle(setting.key)"
          />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>

    <div class="email-section">
      <label class="section-label">通知邮箱</label>
      <div class="email-input-group">
        <input
          v-model="email"
          type="email"
          placeholder="your@email.com"
          class="email-input"
          :disabled="!isEditing"
        />
        <button
          v-if="!isEditing"
          class="edit-button"
          @click="isEditing = true"
        >
          修改
        </button>
        <button
          v-else
          class="save-button"
          @click="handleSaveEmail"
          :disabled="!isValidEmail"
        >
          保存
        </button>
      </div>
    </div>

    <div class="settings-footer">
      <button
        class="save-settings-button"
        :disabled="!hasChanges || isSaving"
        @click="handleSave"
      >
        <span v-if="isSaving" class="loading-spinner"></span>
        <span v-else>保存设置</span>
      </button>
    </div>

    <div v-if="saveSuccess" class="success-message">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
      </svg>
      <span>设置已保存</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'

interface Props {
  userId?: string
  initialSettings?: Record<string, boolean>
  initialEmail?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialSettings: () => ({
    newResource: true,
    pointsChange: true,
    inviteReward: true,
    systemAnnouncement: false
  }),
  initialEmail: ''
})

const emit = defineEmits<{
  save: [settings: Record<string, boolean>, email: string]
}>()

const localSettings = ref({ ...props.initialSettings })
const originalSettings = ref({ ...props.initialSettings })
const email = ref(props.initialEmail)
const originalEmail = ref(props.initialEmail)
const isEditing = ref(false)
const isSaving = ref(false)
const saveSuccess = ref(false)

const settings = [
  {
    key: 'newResource',
    name: '新资源上线通知',
    description: '当有新的资源发布时接收邮件通知',
    icon: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3' })
    ])
  },
  {
    key: 'pointsChange',
    name: '积分变动通知',
    description: '当您的积分发生变化时接收通知',
    icon: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
    ])
  },
  {
    key: 'inviteReward',
    name: '邀请奖励通知',
    description: '当您获得邀请奖励时接收通知',
    icon: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z' })
    ])
  },
  {
    key: 'systemAnnouncement',
    name: '系统公告',
    description: '接收系统重要公告和更新通知',
    icon: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', 'stroke-width': '1.5', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 01-1.44-4.282m3.102.069a18.03 18.03 0 01-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 018.835 2.535M10.34 6.66a23.847 23.847 0 008.835-2.535m0 0A23.74 23.74 0 0018.795 3m.38 1.125a23.91 23.91 0 011.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 001.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 010 3.46' })
    ])
  }
]

const isValidEmail = computed(() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.value)
})

const hasChanges = computed(() => {
  const settingsChanged = JSON.stringify(localSettings.value) !== JSON.stringify(originalSettings.value)
  const emailChanged = email.value !== originalEmail.value
  return settingsChanged || emailChanged
})

const handleToggle = (key: string) => {
  localSettings.value[key] = !localSettings.value[key]
}

const handleSaveEmail = () => {
  if (!isValidEmail.value) return
  isEditing.value = false
}

const handleSave = async () => {
  isSaving.value = true
  
  // 模拟保存
  setTimeout(() => {
    emit('save', localSettings.value, email.value)
    originalSettings.value = { ...localSettings.value }
    originalEmail.value = email.value
    isSaving.value = false
    saveSuccess.value = true
    
    setTimeout(() => {
      saveSuccess.value = false
    }, 3000)
  }, 1000)
}
</script>

<style scoped>
.notification-settings {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.settings-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.settings-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.settings-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
}

.setting-info {
  display: flex;
  gap: 1rem;
  flex: 1;
}

.setting-icon {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  color: white;
  flex-shrink: 0;
}

.setting-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.setting-icon.icon-newResource {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.setting-icon.icon-pointsChange {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.setting-icon.icon-inviteReward {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.setting-icon.icon-systemAnnouncement {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.setting-content {
  flex: 1;
}

.setting-name {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.setting-desc {
  font-size: 0.875rem;
  color: #6b7280;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 3rem;
  height: 1.75rem;
  flex-shrink: 0;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: #e5e7eb;
  border-radius: 9999px;
  transition: all 0.3s ease;
}

.toggle-slider:before {
  content: '';
  position: absolute;
  height: 1.25rem;
  width: 1.25rem;
  left: 0.25rem;
  bottom: 0.25rem;
  background: white;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.toggle-switch input:checked + .toggle-slider {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(1.25rem);
}

.email-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
}

.section-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.email-input-group {
  display: flex;
  gap: 0.5rem;
}

.email-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
}

.email-input:focus {
  outline: none;
  border-color: #667eea;
}

.email-input:disabled {
  background: white;
  color: #6b7280;
}

.edit-button,
.save-button {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.edit-button {
  background: #f3f4f6;
  color: #374151;
}

.edit-button:hover {
  background: #e5e7eb;
}

.save-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.save-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.settings-footer {
  display: flex;
  justify-content: flex-end;
}

.save-settings-button {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.save-settings-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.save-settings-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.success-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: #d1fae5;
  border-radius: 0.5rem;
  color: #065f46;
  font-weight: 600;
}

.success-message svg {
  width: 1.5rem;
  height: 1.5rem;
}
</style>
