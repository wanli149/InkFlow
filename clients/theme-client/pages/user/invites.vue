<template>
  <div class="invites-page">
    <div class="page-header">
      <h1 class="page-title">{{ pageTitle }}</h1>
      <div v-if="loading" class="loading-indicator">
        <div class="spinner"></div>
        <span>加载中...</span>
      </div>
    </div>

    <div v-if="error" class="error-state">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="error-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
      <p class="error-message">加载邀请信息失败，请刷新页面重试</p>
    </div>

    <div v-else class="invites-content">
      <div class="invite-card-section">
        <InviteCard
          :invite-info="inviteInfo"
          @show-q-r-code="showQRCode = true"
        />
      </div>

      <div class="invite-history-section">
        <InviteHistory 
          :invite-info="inviteInfo"
        />
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showQRCode" class="modal-overlay" @click="showQRCode = false">
          <div class="modal-container" @click.stop>
            <button class="modal-close" @click="showQRCode = false">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <InviteQRCode
              :invite-url="inviteUrl"
              :invite-code="inviteCode"
            />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useInvites } from '~/composables/useInvites'
import InviteCard from '~/components/invites/InviteCard.vue'
import InviteHistory from '~/components/invites/InviteHistory.vue'
import InviteQRCode from '~/components/invites/InviteQRCode.vue'

definePageMeta({
  middleware: 'auth'
})

const { user } = useAuth()
const { getMyInviteInfo, generateInviteUrl } = useInvites()

// 获取邀请信息
const { inviteInfo, loading, error } = getMyInviteInfo()

const showQRCode = ref(false)

// 计算邀请码和链接
const inviteCode = computed(() => inviteInfo.value?.inviteCode || '')
const inviteUrl = computed(() => {
  const code = inviteCode.value
  return code ? generateInviteUrl(code) : ''
})

// 页面标题
const pageTitle = computed(() => {
  const totalRewards = inviteInfo.value?.totalRewards || 0
  return totalRewards > 0 ? `邀请推广 (已获得 ${totalRewards} 积分)` : '邀请推广'
})
</script>

<style scoped>
.invites-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.loading-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: #6b7280;
}

.error-icon {
  width: 4rem;
  height: 4rem;
  color: #ef4444;
  margin-bottom: 1rem;
}

.error-message {
  font-size: 1rem;
  margin: 0;
}

.invites-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 1024px) {
  .invites-content {
    grid-template-columns: 400px 1fr;
  }
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-container {
  position: relative;
  max-width: 500px;
  width: 100%;
}

.modal-close {
  position: absolute;
  top: -2.5rem;
  right: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: white;
  border-radius: 50%;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #f3f4f6;
}

.modal-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
