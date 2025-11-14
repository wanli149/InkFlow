<template>
  <div class="resource-card">
    <div class="resource-header">
      <div class="resource-icon">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
      </div>
      <div class="resource-title-section">
        <h4 class="resource-title">{{ resource.title }}</h4>
        <div class="resource-meta">
          <span v-if="resource.fileSize" class="meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
            </svg>
            {{ resource.fileSize }}
          </span>
          <span class="meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
            </svg>
            {{ getPlatformName(resource.platform) }}
          </span>
        </div>
      </div>
    </div>

    <p v-if="resource.description" class="resource-description">
      {{ resource.description }}
    </p>

    <div class="resource-status">
      <div class="status-item">
        <span class="status-label">链接状态</span>
        <span class="status-badge" :class="`status-${resource.linkStatus.toLowerCase()}`">
          {{ getLinkStatusLabel(resource.linkStatus) }}
        </span>
      </div>
      <div v-if="resource.lastCheckedAt" class="status-item">
        <span class="status-label">最后检测</span>
        <span class="status-value">{{ formatTime(resource.lastCheckedAt) }}</span>
      </div>
    </div>

    <div class="resource-pricing">
      <div v-if="resource.isFree" class="price-tag free">
        <span class="price-label">免费资源</span>
        <span v-if="resource.requireAd" class="price-note">需观看广告</span>
      </div>
      <div v-else class="price-options">
        <div v-if="resource.directPrice" class="price-option">
          <span class="price-label">直接付款</span>
          <span class="price-value">¥{{ resource.directPrice }}</span>
        </div>
        <div v-if="resource.pointsPrice" class="price-option">
          <span class="price-label">积分兑换</span>
          <span class="price-value">{{ resource.pointsPrice }} 积分</span>
        </div>
      </div>
    </div>

    <div class="resource-stats">
      <div class="stat-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>{{ resource.viewCount || 0 }} 次查看</span>
      </div>
      <div class="stat-item">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        <span>{{ resource.accessCount || 0 }} 次获取</span>
      </div>
    </div>

    <div class="resource-actions">
      <button
        v-if="resource.linkStatus === 'ACTIVE'"
        class="action-button primary"
        @click="$emit('access', resource.id)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
        </svg>
        获取链接
      </button>
      <button
        v-else
        class="action-button disabled"
        disabled
      >
        链接失效
      </button>
      
      <button
        class="action-button secondary"
        @click="$emit('check', resource.id)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        检测链接
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useResources, type Resource } from '~/composables/useResources'

interface Props {
  resource: Resource
}

defineProps<Props>()

defineEmits<{
  access: [resourceId: string]
  check: [resourceId: string]
}>()

const { getPlatformName, getLinkStatusLabel } = useResources()

const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.resource-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.3s ease;
}

.resource-card:hover {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
}

.resource-header {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.resource-icon {
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.75rem;
  color: white;
}

.resource-icon svg {
  width: 1.75rem;
  height: 1.75rem;
}

.resource-title-section {
  flex: 1;
  min-width: 0;
}

.resource-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resource-meta {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.meta-item svg {
  width: 1rem;
  height: 1rem;
}

.resource-description {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0 0 1rem 0;
}

.resource-status {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-active {
  background: #d1fae5;
  color: #065f46;
}

.status-invalid {
  background: #fee2e2;
  color: #991b1b;
}

.status-checking {
  background: #dbeafe;
  color: #1e40af;
}

.status-value {
  font-size: 0.875rem;
  color: #374151;
}

.resource-pricing {
  margin-bottom: 1rem;
}

.price-tag {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
}

.price-tag.free {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.price-label {
  font-weight: 600;
}

.price-note {
  font-size: 0.875rem;
  opacity: 0.9;
}

.price-options {
  display: flex;
  gap: 1rem;
}

.price-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.price-option .price-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.price-option .price-value {
  font-size: 1.125rem;
  font-weight: 700;
  color: #111827;
}

.resource-stats {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem 0;
  border-top: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.stat-item svg {
  width: 1.25rem;
  height: 1.25rem;
}

.resource-actions {
  display: flex;
  gap: 0.75rem;
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.action-button.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.action-button.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.action-button.secondary {
  background: #f3f4f6;
  color: #374151;
}

.action-button.secondary:hover {
  background: #e5e7eb;
}

.action-button.disabled {
  background: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}
</style>
