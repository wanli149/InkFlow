<template>
  <div class="widget widget-countdown">
    <h3 class="widget-title">{{ settings.title || '活动倒计时' }}</h3>

    <div v-if="isExpired" class="expired-message">
      <p>{{ settings.expiredMessage || '活动已结束' }}</p>
    </div>

    <div v-else class="countdown-container">
      <p v-if="settings.description" class="countdown-description">
        {{ settings.description }}
      </p>

      <div class="countdown-display" :class="`style-${settings.style || 'default'}`">
        <div class="time-unit">
          <span class="time-value">{{ timeLeft.days }}</span>
          <span class="time-label">天</span>
        </div>
        <div class="time-separator">:</div>
        <div class="time-unit">
          <span class="time-value">{{ timeLeft.hours }}</span>
          <span class="time-label">时</span>
        </div>
        <div class="time-separator">:</div>
        <div class="time-unit">
          <span class="time-value">{{ timeLeft.minutes }}</span>
          <span class="time-label">分</span>
        </div>
        <div class="time-separator">:</div>
        <div class="time-unit">
          <span class="time-value">{{ timeLeft.seconds }}</span>
          <span class="time-label">秒</span>
        </div>
      </div>

      <p v-if="settings.targetDate" class="target-date">
        目标时间：{{ formatTargetDate(settings.targetDate) }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  settings: {
    title?: string;
    description?: string;
    targetDate: string; // ISO 8601 格式
    timezone?: string;
    style?: 'default' | 'flip' | 'circle';
    expiredMessage?: string;
    hideOnExpired?: boolean;
  };
}

const props = defineProps<Props>();

const timeLeft = ref({
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
});

const isExpired = ref(false);

const calculateTimeLeft = () => {
  const target = new Date(props.settings.targetDate).getTime();
  const now = new Date().getTime();
  const difference = target - now;

  if (difference <= 0) {
    isExpired.value = true;
    timeLeft.value = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return;
  }

  timeLeft.value = {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((difference % (1000 * 60)) / 1000),
  };
};

const formatTargetDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// 初始化和定时更新
onMounted(() => {
  calculateTimeLeft();
  const interval = setInterval(calculateTimeLeft, 1000);

  onUnmounted(() => {
    clearInterval(interval);
  });
});
</script>

<style scoped lang="scss">
.widget-countdown {
  // Widget 基础样式继承
}

.expired-message {
  text-align: center;
  padding: 2rem 1rem;
  color: #999;
  font-size: 0.875rem;
}

.countdown-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.countdown-description {
  text-align: center;
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

.countdown-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;

  &.style-default {
    background: linear-gradient(135deg, var(--puyu-accent-color) 0%, #2d4a47 100%);
  }

  &.style-flip {
    background: #2c3e50;
  }

  &.style-circle {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  }
}

.time-unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  min-width: 3rem;
}

.time-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: white;
  font-family: 'Courier New', monospace;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.time-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.time-separator {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  opacity: 0.6;
  margin: 0 0.25rem;
}

.target-date {
  text-align: center;
  font-size: 0.75rem;
  color: #999;
  margin: 0;
}
</style>
