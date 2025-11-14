<template>
  <div class="notifications-page">
    <div class="page-header">
      <h1 class="page-title">通知设置</h1>
      <p class="page-description">管理您的邮件通知偏好</p>
    </div>

    <NotificationSettings
      :userId="userId"
      :initial-settings="settings"
      :initial-email="email"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import NotificationSettings from '~/components/common/NotificationSettings.vue'

definePageMeta({
  middleware: 'auth'
})

const userId = ref('current-user-id')
const email = ref('user@example.com')
const settings = ref({
  newResource: true,
  pointsChange: true,
  inviteReward: true,
  systemAnnouncement: false
})

const handleSave = (newSettings: Record<string, boolean>, newEmail: string) => {
  console.log('保存设置:', newSettings, newEmail)
  // TODO: 调用 API 保存设置
}

// TODO: 从 API 加载真实数据
</script>

<style scoped>
.notifications-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.page-description {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}
</style>
