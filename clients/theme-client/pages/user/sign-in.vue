<template>
  <div class="sign-in-page">
    <div class="page-header">
      <h1 class="page-title">每日签到</h1>
    </div>

    <div class="sign-in-card">
      <SignInButton
        size="large"
        @signed-in="handleSignedIn"
      />
      
      <div v-if="signInResult" class="sign-in-result">
        <div class="result-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" />
          </svg>
        </div>
        <h2 class="result-title">签到成功！</h2>
        <p class="result-message">获得 {{ signInResult.pointsEarned }} 积分</p>
        <p class="result-stats">已连续签到 {{ signInResult.consecutiveDays }} 天</p>
      </div>
    </div>

    <div class="calendar-section">
      <SignInCalendar />
    </div>

    <div class="rewards-info">
      <h3 class="info-title">签到奖励规则</h3>
      <div class="rewards-grid">
        <div v-for="day in 7" :key="day" class="reward-item">
          <div class="reward-day">第{{ day }}天</div>
          <div class="reward-points">{{ getRewardPoints(day) }}积分</div>
        </div>
      </div>
      <p class="info-note">连续签到7天后重新开始计算</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useSignIn } from '~/composables/useSignIn'
import { useAuth } from '~/composables/useAuth'
import SignInButton from '~/components/points/SignInButton.vue'
import SignInCalendar from '~/components/points/SignInCalendar.vue'

definePageMeta({
  middleware: 'auth'
})

// 使用 composables
const { canSignIn } = useSignIn()
const { user } = useAuth()

const signInResult = ref<{ pointsEarned: number; consecutiveDays: number; totalPoints: number } | null>(null)

const handleSignedIn = (result: { pointsEarned: number; consecutiveDays: number; totalPoints: number }) => {
  signInResult.value = result
}

const getRewardPoints = (day: number) => {
  if (day === 7) return 10
  return day
}

// 设置页面标题
useHead({
  title: '每日签到'
})
</script>

<style scoped>
.sign-in-page {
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
  margin: 0;
}

.sign-in-card {
  background: white;
  border-radius: 1rem;
  padding: 3rem 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  text-align: center;
  margin-bottom: 2rem;
}

.sign-in-result {
  margin-top: 2rem;
}

.result-icon {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  color: #10b981;
}

.result-icon svg {
  width: 100%;
  height: 100%;
}

.result-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.result-message {
  font-size: 1.125rem;
  color: #667eea;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
}

.result-stats {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.calendar-section {
  margin-bottom: 2rem;
}

.rewards-info {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.info-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 1rem 0;
}

.rewards-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.reward-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.reward-day {
  font-size: 0.75rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.reward-points {
  font-size: 1rem;
  font-weight: 700;
  color: #667eea;
}

.info-note {
  font-size: 0.875rem;
  color: #6b7280;
  text-align: center;
  margin: 0;
}
</style>
