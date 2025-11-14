<template>
  <div class="invite-card">
    <div class="card-header">
      <div class="header-icon">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      </div>
      <div class="header-content">
        <h3 class="card-title">邀请好友，赚积分</h3>
        <p class="card-description">分享您的邀请码，好友注册后双方都能获得奖励</p>
      </div>
    </div>

    <div class="invite-code-section">
      <div class="section-label">我的邀请码</div>
      <div class="code-display">
        <input
          ref="codeInput"
          type="text"
          :value="inviteCode"
          readonly
          class="code-input"
        />
        <button class="copy-button" @click="copyCode">
          <svg v-if="!codeCopied" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
          </svg>
          {{ codeCopied ? '已复制' : '复制' }}
        </button>
      </div>
    </div>

    <div class="invite-link-section">
      <div class="section-label">邀请链接</div>
      <div class="link-display">
        <input
          ref="linkInput"
          type="text"
          :value="inviteUrl"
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
          {{ linkCopied ? '已复制' : '复制' }}
        </button>
      </div>
    </div>

    <div class="share-actions">
      <button class="share-button qrcode" @click="$emit('showQRCode')">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
        </svg>
        生成二维码
      </button>
      
      <button class="share-button wechat" @click="shareToWechat">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
        </svg>
        分享到微信
      </button>
    </div>

    <div class="rewards-info">
      <div class="reward-item">
        <div class="reward-icon inviter">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        </div>
        <div class="reward-content">
          <div class="reward-title">您的奖励</div>
          <div class="reward-details">
            <span>好友注册: +{{ inviterRegisterReward }}积分</span>
            <span>好友首充: +{{ inviterPayReward }}积分</span>
          </div>
        </div>
      </div>
      
      <div class="reward-item">
        <div class="reward-icon invitee">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
          </svg>
        </div>
        <div class="reward-content">
          <div class="reward-title">好友奖励</div>
          <div class="reward-details">
            <span>注册成功: +{{ inviteeRegisterReward }}积分</span>
            <span>首次充值: +{{ inviteePayReward }}积分</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useInvites, type InviteInfo } from '~/composables/useInvites'

interface Props {
  inviteInfo?: InviteInfo
}

const props = defineProps<Props>()

const emit = defineEmits<{
  showQRCode: []
}>()

const { 
  getMyInviteInfo, 
  getInviteRewardConfig,
  copyInviteCode, 
  copyInviteUrl, 
  generateInviteUrl 
} = useInvites()

// 获取邀请信息和奖励配置
const { inviteInfo: apiInviteInfo, loading: inviteLoading } = getMyInviteInfo()
const { config: rewardConfig, loading: configLoading } = getInviteRewardConfig()

const codeInput = ref<HTMLInputElement>()
const linkInput = ref<HTMLInputElement>()
const codeCopied = ref(false)
const linkCopied = ref(false)

// 使用传入的 props 或 API 数据
const currentInviteInfo = computed(() => props.inviteInfo || apiInviteInfo.value)

const inviteCode = computed(() => currentInviteInfo.value?.inviteCode || '')
const inviteUrl = computed(() => {
  const code = inviteCode.value
  return code ? generateInviteUrl(code) : ''
})

// 奖励配置
const inviterRegisterReward = computed(() => rewardConfig.value?.registerReward || 5)
const inviterPayReward = computed(() => rewardConfig.value?.firstPayReward || 20)
const inviteeRegisterReward = computed(() => rewardConfig.value?.inviteeRegisterReward || 3)
const inviteePayReward = computed(() => rewardConfig.value?.inviteeFirstPayReward || 5)

const copyCode = async () => {
  if (!inviteCode.value) return
  
  const success = await copyInviteCode(inviteCode.value)
  if (success) {
    codeCopied.value = true
    setTimeout(() => {
      codeCopied.value = false
    }, 2000)
  }
}

const copyLink = async () => {
  if (!inviteUrl.value) return
  
  const success = await copyInviteUrl(inviteUrl.value)
  if (success) {
    linkCopied.value = true
    setTimeout(() => {
      linkCopied.value = false
    }, 2000)
  }
}

const shareToWechat = () => {
  // 实际实现需要集成微信分享SDK
  // 这里先复制链接到剪贴板
  copyLink()
  alert('邀请链接已复制，请在微信中粘贴分享')
}
</script>

<style scoped>
.invite-card {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.header-icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.75rem;
  color: white;
  flex-shrink: 0;
}

.header-icon svg {
  width: 1.75rem;
  height: 1.75rem;
}

.header-content {
  flex: 1;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.card-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.invite-code-section,
.invite-link-section {
  margin-bottom: 1.5rem;
}

.section-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.code-display,
.link-display {
  display: flex;
  gap: 0.5rem;
}

.code-input,
.link-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-family: monospace;
  font-size: 0.875rem;
  background: #f9fafb;
}

.code-input {
  text-align: center;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.1em;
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

.share-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.share-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  color: #374151;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.share-button:hover {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-2px);
}

.share-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.share-button.qrcode:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.share-button.wechat:hover {
  border-color: #10b981;
  color: #10b981;
  background: rgba(16, 185, 129, 0.05);
}

.rewards-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  border-radius: 0.75rem;
}

.reward-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
}

.reward-icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: white;
}

.reward-icon.inviter {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.reward-icon.invitee {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.reward-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.reward-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.reward-title {
  font-weight: 600;
  color: #111827;
  font-size: 0.875rem;
}

.reward-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
}
</style>
