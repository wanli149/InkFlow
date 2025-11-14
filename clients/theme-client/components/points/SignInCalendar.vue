<template>
  <div class="sign-in-calendar" :class="{ 'is-loading': calendarLoading || statsLoading }">
    <div class="calendar-header">
      <h3 class="calendar-title">{{ currentMonth }}</h3>
      <div class="consecutive-days">
        <span class="label">连续签到</span>
        <span class="value">
          <template v-if="calendarLoading">...</template>
          <template v-else>{{ consecutiveDays }} 天</template>
        </span>
      </div>
    </div>

    <div class="calendar-grid">
      <div v-for="day in weekDays" :key="day" class="week-day">
        {{ day }}
      </div>
      
      <div
        v-for="date in calendarDates"
        :key="date.key"
        class="calendar-date"
        :class="{
          'is-today': date.isToday,
          'is-signed': date.isSigned,
          'is-disabled': date.isDisabled,
          'is-future': date.isFuture
        }"
        @click="handleDateClick(date)"
      >
        <span class="date-number">{{ date.day }}</span>
        <span v-if="date.isSigned" class="check-icon">✓</span>
        <span v-if="date.points" class="points-badge">+{{ date.points }}</span>
      </div>
    </div>

    <div class="calendar-footer">
      <div class="stats">
        <div class="stat-item">
          <span class="stat-label">本月签到</span>
          <span class="stat-value">
            <template v-if="calendarLoading">...</template>
            <template v-else>{{ monthlySignIns }} 天</template>
          </span>
        </div>
        <div class="stat-item">
          <span class="stat-label">累计积分</span>
          <span class="stat-value">
            <template v-if="statsLoading">...</template>
            <template v-else>{{ totalPoints }} 分</template>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useSignIn } from '~/composables/useSignIn'
import { useAuth } from '~/composables/useAuth'

interface Props {
  year?: number
  month?: number
}

const props = withDefaults(defineProps<Props>(), {
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1
})

interface CalendarDate {
  key: string
  day: number
  date: Date
  isToday: boolean
  isSigned: boolean
  isDisabled: boolean
  isFuture: boolean
  points?: number
}

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

// 使用 composables
const { consecutiveDays, getMonthlyCalendar, getSignInStats } = useSignIn()
const { isAuthenticated } = useAuth()

// 查询月度签到日历
const { result: calendarResult, loading: calendarLoading } = getMonthlyCalendar(props.year, props.month)

// 查询签到统计
const { result: statsResult, loading: statsLoading } = getSignInStats()

// 计算属性
const currentMonth = computed(() => {
  return `${props.year}年${props.month}月`
})

const signedDates = computed(() => {
  return calendarResult.value?.monthlySignInCalendar?.signedDates || []
})

const monthlySignIns = computed(() => {
  return signedDates.value.length
})

const totalPoints = computed(() => {
  return statsResult.value?.signInStats?.totalPointsEarned || 0
})

const calendarDates = computed<CalendarDate[]>(() => {
  const year = props.year
  const month = props.month - 1 // JavaScript 月份从 0 开始
  const now = new Date()
  
  // 获取当月第一天和最后一天
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // 获取第一天是星期几
  const firstDayOfWeek = firstDay.getDay()
  
  const dates: CalendarDate[] = []
  
  // 填充上个月的日期
  for (let i = 0; i < firstDayOfWeek; i++) {
    const date = new Date(year, month, -firstDayOfWeek + i + 1)
    dates.push({
      key: `prev-${i}`,
      day: date.getDate(),
      date,
      isToday: false,
      isSigned: false,
      isDisabled: true,
      isFuture: false
    })
  }
  
  // 填充当月的日期
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month, day)
    const isToday = isSameDay(date, now)
    const isFuture = date > now
    const isSigned = signedDates.value.includes(day)
    
    dates.push({
      key: `current-${day}`,
      day,
      date,
      isToday,
      isSigned,
      isDisabled: false,
      isFuture,
      points: isSigned ? getPointsForDay(day) : undefined
    })
  }
  
  // 填充下个月的日期
  const remainingDays = 42 - dates.length // 6行 x 7列
  for (let i = 1; i <= remainingDays; i++) {
    const date = new Date(year, month + 1, i)
    dates.push({
      key: `next-${i}`,
      day: i,
      date,
      isToday: false,
      isSigned: false,
      isDisabled: true,
      isFuture: true
    })
  }
  
  return dates
})

// 辅助函数
function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}

function getPointsForDay(day: number): number {
  // 根据连续签到天数计算积分
  // 这里简化处理，实际应该从 API 获取具体的积分记录
  const dayIndex = signedDates.value.indexOf(day)
  if (dayIndex >= 0) {
    // 模拟连续签到奖励：1-7天循环
    const consecutiveDay = (dayIndex % 7) + 1
    return consecutiveDay === 7 ? 10 : consecutiveDay
  }
  return 1
}

const handleDateClick = (date: CalendarDate) => {
  if (date.isDisabled || date.isFuture) return
  
  // 显示签到详情
  console.log('查看签到详情:', {
    date: date.date,
    isSigned: date.isSigned,
    points: date.points
  })
}

// 监听 props 变化，重新查询数据
watch([() => props.year, () => props.month], () => {
  // 查询会自动重新执行
}, { immediate: true })
</script>

<style scoped>
.sign-in-calendar {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: opacity 0.3s ease;
}

.sign-in-calendar.is-loading {
  opacity: 0.7;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.calendar-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.consecutive-days {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 9999px;
  color: white;
  font-size: 0.875rem;
}

.consecutive-days .value {
  font-weight: 600;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.week-day {
  text-align: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  padding: 0.5rem;
}

.calendar-date {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
  background: #f9fafb;
}

.calendar-date:hover:not(.is-disabled):not(.is-future) {
  background: #e5e7eb;
  transform: scale(1.05);
}

.calendar-date.is-today {
  background: #dbeafe;
  border: 2px solid #3b82f6;
}

.calendar-date.is-signed {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.calendar-date.is-disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.calendar-date.is-future {
  opacity: 0.5;
  cursor: not-allowed;
}

.date-number {
  font-size: 0.875rem;
  font-weight: 500;
}

.check-icon {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  font-size: 0.75rem;
  font-weight: bold;
}

.points-badge {
  position: absolute;
  bottom: 0.125rem;
  font-size: 0.625rem;
  font-weight: 600;
  opacity: 0.9;
}

.calendar-footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}
</style>
