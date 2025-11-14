<template>
  <div class="rewarded-ad-player">
    <div v-if="!isPlaying && !isCompleted" class="ad-preview">
      <div class="preview-content">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="preview-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
        </svg>
        <h3 class="preview-title">观看广告获取资源</h3>
        <p class="preview-description">观看完整广告后即可免费获取资源链接</p>
        <div v-if="!configLoading" class="preview-info">
          <div class="info-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>广告时长: {{ duration }}秒</span>
          </div>
          <div class="info-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>今日剩余: {{ remainingViews }}/{{ dailyLimit }} 次</span>
          </div>
        </div>
        
        <div v-if="configLoading" class="loading-state">
          <div class="spinner"></div>
          <span>加载配置中...</span>
        </div>
        
        <button 
          v-else
          class="start-button" 
          :disabled="!canWatch"
          @click="startAd"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966l-5.603 3.113A1.125 1.125 0 019 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113z" clip-rule="evenodd" />
          </svg>
          {{ canWatch ? '开始观看' : '今日次数已用完' }}
        </button>
      </div>
    </div>

    <div v-else-if="isPlaying" class="ad-player">
      <div class="player-container">
        <div class="video-placeholder">
          <div class="loading-animation">
            <div class="loading-circle"></div>
            <div class="loading-circle"></div>
            <div class="loading-circle"></div>
          </div>
          <p class="loading-text">广告加载中...</p>
        </div>
        
        <div class="player-controls">
          <AdCountdown
            :duration="duration"
            :current="currentTime"
            @complete="handleAdComplete"
          />
          
          <div class="control-info">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
            <span>请完整观看广告，不可跳过</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="isCompleted" class="ad-completed">
      <div class="completed-content">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
          </svg>
        </div>
        <h3 class="completed-title">广告观看完成</h3>
        <p class="completed-message">恭喜您获得免费下载机会！</p>
        <div class="reward-info">
          <div class="reward-item">
            <span class="reward-label">奖励</span>
            <span class="reward-value">1次免费获取</span>
          </div>
          <div class="reward-item">
            <span class="reward-label">今日剩余</span>
            <span class="reward-value">{{ Math.max(0, remainingViews - 1) }}/{{ dailyLimit }} 次</span>
          </div>
        </div>
        
        <button class="close-button" @click="handleClose">
          继续获取资源
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAds } from '~/composables/useAds'
import AdCountdown from './AdCountdown.vue'

interface Props {
  adSlotId?: string
  resourceId?: string
}

const props = withDefaults(defineProps<Props>(), {
  adSlotId: 'download_reward_video'
})

const emit = defineEmits<{
  complete: [adViewId: string]
  close: []
  error: [error: string]
}>()

const { 
  getAdRewardConfig, 
  getMyAdViewsToday,
  startAdView, 
  completeAdView,
  canWatchAd 
} = useAds()

// 获取广告配置和今日观看次数
const { config, loading: configLoading } = getAdRewardConfig(props.adSlotId)
const { viewsToday, refetch: refetchViews } = getMyAdViewsToday()

const isPlaying = ref(false)
const isCompleted = ref(false)
const currentTime = ref(0)
const adViewId = ref('')
const error = ref('')

let playTimer: ReturnType<typeof setInterval> | null = null

// 计算属性
const duration = computed(() => config.value?.requiredDuration || 30)
const dailyLimit = computed(() => config.value?.dailyLimit || 5)
const remainingViews = computed(() => {
  const limit = dailyLimit.value
  const used = viewsToday.value || 0
  return Math.max(0, limit - used)
})

const canWatch = computed(() => {
  return canWatchAd(config.value) && remainingViews.value > 0
})

const startAd = async () => {
  if (!canWatch.value) {
    error.value = '今日观看次数已达上限'
    emit('error', error.value)
    return
  }

  try {
    // 调用后端 API 开始观看广告
    const result = await startAdView(props.adSlotId, props.resourceId)
    
    if (result && result.success && result.adViewId) {
      adViewId.value = result.adViewId
      
      // 开始播放
      isPlaying.value = true
      currentTime.value = 0
      
      // 模拟广告播放计时器
      playTimer = setInterval(() => {
        currentTime.value++
      }, 1000)
    } else {
      error.value = result?.message || '广告加载失败'
      emit('error', error.value)
    }
  } catch (err: any) {
    error.value = err.message || '广告加载失败，请稍后重试'
    emit('error', error.value)
  }
}

const handleAdComplete = async () => {
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = null
  }
  
  if (!adViewId.value) {
    error.value = '广告观看记录丢失'
    emit('error', error.value)
    return
  }

  try {
    // 调用后端 API 完成观看广告
    const result = await completeAdView(adViewId.value, currentTime.value)
    
    if (result && result.success) {
      isPlaying.value = false
      isCompleted.value = true
      
      // 刷新今日观看次数
      refetchViews()
      
      // 通知父组件完成
      emit('complete', adViewId.value)
    } else {
      error.value = result?.message || '广告验证失败'
      emit('error', error.value)
    }
  } catch (err: any) {
    error.value = err.message || '广告验证失败'
    emit('error', error.value)
  }
}

const handleClose = () => {
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = null
  }
  emit('close')
}

onUnmounted(() => {
  if (playTimer) {
    clearInterval(playTimer)
  }
})
</script>

<style scoped>
.rewarded-ad-player {
  background: white;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.ad-preview {
  padding: 3rem 2rem;
}

.preview-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.preview-icon {
  width: 5rem;
  height: 5rem;
  color: #10b981;
  margin-bottom: 1.5rem;
}

.preview-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.preview-description {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 2rem 0;
}

.preview-info {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.info-item svg {
  width: 1.25rem;
  height: 1.25rem;
}

.start-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 9999px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  font-size: 1.125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(16, 185, 129, 0.4);
}

.start-button svg {
  width: 1.5rem;
  height: 1.5rem;
}

.start-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.loading-state {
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

.close-button {
  margin-top: 1.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.ad-player {
  padding: 2rem;
}

.player-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.video-placeholder {
  aspect-ratio: 16 / 9;
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  border-radius: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.loading-animation {
  display: flex;
  gap: 0.5rem;
}

.loading-circle {
  width: 1rem;
  height: 1rem;
  background: white;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-circle:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-circle:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.loading-text {
  color: white;
  font-size: 1rem;
  margin: 0;
}

.player-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.control-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #fef3c7;
  border-radius: 0.5rem;
  color: #92400e;
  font-size: 0.875rem;
}

.control-info svg {
  width: 1.25rem;
  height: 1.25rem;
}

.ad-completed {
  padding: 3rem 2rem;
}

.completed-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.success-icon {
  width: 5rem;
  height: 5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 50%;
  color: white;
  margin-bottom: 1.5rem;
}

.success-icon svg {
  width: 3rem;
  height: 3rem;
}

.completed-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.completed-message {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 2rem 0;
}

.reward-info {
  display: flex;
  gap: 2rem;
  padding: 1.5rem;
  background: #f0fdf4;
  border-radius: 0.75rem;
  border: 2px solid #10b981;
}

.reward-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.reward-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.reward-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #10b981;
}
</style>
