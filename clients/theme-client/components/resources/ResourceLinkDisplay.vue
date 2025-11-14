<template>
  <div class="link-display" :class="{ 'is-expired': isExpired }">
    <div v-if="!isExpired" class="link-content">
      <div class="countdown-banner">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>链接将在 <strong>{{ remainingSeconds }}</strong> 秒后隐藏</span>
      </div>

      <div class="link-section">
        <div class="section-header">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
          </svg>
          <span class="section-title">{{ getPlatformName(platform) }}</span>
        </div>
        
        <div class="link-box">
          <input
            ref="linkInput"
            type="text"
            :value="link"
            readonly
            class="link-input"
          />
          <button class="copy-button" @click="copyLink">
            <svg v-if="!linkCopied" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
            </svg>
            <span>{{ linkCopied ? '已复制' : '复制' }}</span>
          </button>
        </div>
      </div>

      <div v-if="password" class="password-section">
        <div class="section-header">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
          </svg>
          <span class="section-title">提取码</span>
        </div>
        
        <div class="password-box">
          <input
            ref="passwordInput"
            type="text"
            :value="password"
            readonly
            class="password-input"
          />
          <button class="copy-button" @click="copyPassword">
            <svg v-if="!passwordCopied" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
            </svg>
            <span>{{ passwordCopied ? '已复制' : '复制' }}</span>
          </button>
        </div>
      </div>

      <div class="tips-section">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <div class="tips-content">
          <p>• 请及时保存到您的网盘</p>
          <p>• 下次查看需要观看广告</p>
          <p v-if="resourceId">• 链接失效？<button @click="handleReportInvalid" class="report-link">点击报告</button></p>
        </div>
      </div>

      <div class="warning-section">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <span>查看链接后不支持退款</span>
      </div>
    </div>

    <div v-else class="expired-content">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="expired-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h3 class="expired-title">链接已隐藏</h3>
      <p class="expired-message">需要再次查看？</p>
      <button class="reaccess-button" @click="$emit('reaccess')">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
        </svg>
        观看广告重新获取
      </button>
      <p class="remaining-views">今日剩余查看次数: {{ remainingViews }}/5</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useResources } from '~/composables/useResources'
import { useToast } from '~/composables/useToast'

interface Props {
  link: string
  password?: string
  platform: string
  expiresAt?: string
  resourceId?: string
  remainingViews?: number
}

const props = withDefaults(defineProps<Props>(), {
  remainingViews: 5
})

const emit = defineEmits<{
  reaccess: []
  report: [resourceId: string]
}>()

const { getPlatformName, reportInvalidLink } = useResources()
const { showToast } = useToast()

const linkInput = ref<HTMLInputElement>()
const passwordInput = ref<HTMLInputElement>()
const linkCopied = ref(false)
const passwordCopied = ref(false)
const remainingSeconds = ref(30)
const isExpired = ref(false)

let countdownTimer: ReturnType<typeof setInterval> | null = null

const copyLink = async () => {
  if (!linkInput.value) return
  
  try {
    await navigator.clipboard.writeText(props.link)
    linkCopied.value = true
    showToast('链接已复制到剪贴板', 'success')
    setTimeout(() => {
      linkCopied.value = false
    }, 2000)
  } catch (err) {
    // Fallback
    linkInput.value.select()
    document.execCommand('copy')
    linkCopied.value = true
    showToast('链接已复制到剪贴板', 'success')
    setTimeout(() => {
      linkCopied.value = false
    }, 2000)
  }
}

const copyPassword = async () => {
  if (!passwordInput.value || !props.password) return
  
  try {
    await navigator.clipboard.writeText(props.password)
    passwordCopied.value = true
    showToast('提取码已复制到剪贴板', 'success')
    setTimeout(() => {
      passwordCopied.value = false
    }, 2000)
  } catch (err) {
    // Fallback
    passwordInput.value.select()
    document.execCommand('copy')
    passwordCopied.value = true
    showToast('提取码已复制到剪贴板', 'success')
    setTimeout(() => {
      passwordCopied.value = false
    }, 2000)
  }
}

const handleReportInvalid = async () => {
  if (!props.resourceId) return
  
  const success = await reportInvalidLink(props.resourceId, '用户报告链接失效')
  if (success) {
    emit('report', props.resourceId)
  }
}

const startCountdown = () => {
  // 如果有明确的过期时间，使用它
  if (props.expiresAt) {
    const expiresTime = new Date(props.expiresAt).getTime()
    const now = Date.now()
    const diff = Math.max(0, Math.floor((expiresTime - now) / 1000))
    remainingSeconds.value = diff
  }
  
  countdownTimer = setInterval(() => {
    remainingSeconds.value--
    if (remainingSeconds.value <= 0) {
      isExpired.value = true
      if (countdownTimer) {
        clearInterval(countdownTimer)
      }
    }
  }, 1000)
}

// 监听 expiresAt 变化
watch(() => props.expiresAt, () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  isExpired.value = false
  startCountdown()
})

onMounted(() => {
  startCountdown()
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped>
.link-display {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.link-display.is-expired {
  background: #f9fafb;
}

.countdown-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-radius: 0.75rem;
  color: white;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

.countdown-banner svg {
  width: 1.25rem;
  height: 1.25rem;
}

.countdown-banner strong {
  font-size: 1.125rem;
  font-weight: 700;
}

.link-section,
.password-section {
  margin-bottom: 1.5rem;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #6b7280;
}

.section-header svg {
  width: 1.25rem;
  height: 1.25rem;
}

.section-title {
  font-weight: 600;
  font-size: 0.875rem;
}

.link-box,
.password-box {
  display: flex;
  gap: 0.5rem;
}

.link-input,
.password-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-family: monospace;
  font-size: 0.875rem;
  background: #f9fafb;
}

.link-input:focus,
.password-input:focus {
  outline: none;
  border-color: #667eea;
}

.copy-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.copy-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.copy-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.tips-section {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: #dbeafe;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #1e40af;
  margin-bottom: 1rem;
}

.tips-section svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.tips-content p {
  margin: 0.25rem 0;
}

.report-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.report-link:hover {
  text-decoration: underline;
}

.warning-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #fee2e2;
  border-radius: 0.5rem;
  color: #991b1b;
  font-size: 0.875rem;
  font-weight: 600;
}

.warning-section svg {
  width: 1.25rem;
  height: 1.25rem;
}

.expired-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.expired-icon {
  width: 4rem;
  height: 4rem;
  color: #d1d5db;
  margin-bottom: 1rem;
}

.expired-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.expired-message {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 1.5rem 0;
}

.reaccess-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
}

.reaccess-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.reaccess-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.remaining-views {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}
</style>
