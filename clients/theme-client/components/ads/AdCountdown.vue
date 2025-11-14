<template>
  <div class="ad-countdown">
    <div class="countdown-container">
      <div class="progress-ring">
        <svg class="progress-svg" :width="size" :height="size">
          <circle
            class="progress-ring-bg"
            :cx="center"
            :cy="center"
            :r="radius"
            :stroke-width="strokeWidth"
          />
          <circle
            class="progress-ring-fill"
            :cx="center"
            :cy="center"
            :r="radius"
            :stroke-width="strokeWidth"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="dashOffset"
            :stroke="progressColor"
            :style="{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }"
          />
        </svg>
        <div class="countdown-text">
          <span class="countdown-number">{{ remainingSeconds }}</span>
          <span class="countdown-label">秒</span>
        </div>
      </div>
      
      <div class="countdown-info">
        <div class="info-text">
          <span v-if="!isCompleted">广告播放中，请勿关闭</span>
          <span v-else class="completed-text">✓ 观看完成</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" :style="{ width: `${progress}%` }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAds } from '~/composables/useAds'

interface Props {
  duration: number
  current: number
  size?: number
  strokeWidth?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 120,
  strokeWidth: 8
})

const emit = defineEmits<{
  complete: []
}>()

const { formatDuration, calculateProgress } = useAds()

const isCompleted = ref(false)

const center = computed(() => props.size / 2)
const radius = computed(() => (props.size - props.strokeWidth) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)

const remainingSeconds = computed(() => {
  return Math.max(0, props.duration - props.current)
})

const progress = computed(() => {
  return calculateProgress(props.current, props.duration)
})

const dashOffset = computed(() => {
  const offset = circumference.value * (1 - progress.value / 100)
  return offset
})

// 格式化显示时间
const formattedTime = computed(() => {
  return formatDuration(remainingSeconds.value)
})

// 进度颜色
const progressColor = computed(() => {
  if (isCompleted.value) return '#10b981' // 绿色
  if (progress.value > 80) return '#f59e0b' // 黄色
  return '#667eea' // 蓝色
})

watch(() => props.current, (newValue) => {
  if (newValue >= props.duration && !isCompleted.value) {
    isCompleted.value = true
    emit('complete')
  }
})
</script>

<style scoped>
.ad-countdown {
  display: flex;
  justify-content: center;
  padding: 1rem;
}

.countdown-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.progress-ring {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-svg {
  transform: rotate(0deg);
}

.progress-ring-bg {
  fill: none;
  stroke: #e5e7eb;
}

.progress-ring-fill {
  fill: none;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.3s ease, stroke 0.3s ease;
}

.countdown-text {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.countdown-number {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  line-height: 1;
}

.countdown-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.countdown-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 20rem;
}

.info-text {
  font-size: 0.875rem;
  color: #6b7280;
  text-align: center;
}

.completed-text {
  color: #10b981;
  font-weight: 600;
}

.progress-bar {
  width: 100%;
  height: 0.5rem;
  background: #e5e7eb;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-radius: 9999px;
  transition: width 0.3s ease;
}
</style>
