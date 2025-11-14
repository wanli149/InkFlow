<template>
  <div class="sign-in-statistics-page">
    <PageHeader
      title="签到统计分析"
      description="查看签到系统的整体运营数据和用户活跃度分析"
    />

    <!-- 概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      <UCard>
        <div class="text-sm text-gray-500">今日签到</div>
        <div class="text-2xl font-bold">{{ stats.todayCount }}</div>
        <div class="text-xs text-gray-400 mt-1">
          签到率: {{ stats.todayRate }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">本月签到</div>
        <div class="text-2xl font-bold text-blue-600">
          {{ stats.monthCount.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.monthGrowth > 0 ? '+' : '' }}{{ stats.monthGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">连续7天+</div>
        <div class="text-2xl font-bold text-green-600">
          {{ stats.consecutive7Days }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          占比: {{ ((stats.consecutive7Days / stats.activeUsers) * 100).toFixed(1) }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">连续30天+</div>
        <div class="text-2xl font-bold text-purple-600">
          {{ stats.consecutive30Days }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          占比: {{ ((stats.consecutive30Days / stats.activeUsers) * 100).toFixed(1) }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">积分发放</div>
        <div class="text-2xl font-bold text-orange-600">
          {{ stats.totalPointsEarned.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          本月发放
        </div>
      </UCard>
    </div>

    <!-- 趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">签到趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">每日签到人数趋势图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">签到率趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">签到率趋势图</span>
        </div>
      </UCard>
    </div>

    <!-- 连续签到分布 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">连续签到天数分布</h3>
      </template>
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div
          v-for="item in consecutiveDistribution"
          :key="item.days"
          class="text-center p-4 bg-gray-50 rounded-lg"
        >
          <div class="text-2xl font-bold" :class="item.color">
            {{ item.count }}
          </div>
          <div class="text-sm text-gray-600 mt-1">{{ item.label }}</div>
          <div class="text-xs text-gray-400 mt-1">
            {{ item.percentage }}%
          </div>
        </div>
      </div>
    </UCard>

    <!-- Top 签到用户 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">Top 签到用户排行</h3>
      </template>
      <UTable :rows="topUsers" :columns="topUsersColumns">
        <template #rank-data="{ row, index }">
          <div class="flex items-center gap-2">
            <UBadge
              v-if="index < 3"
              :color="['yellow', 'gray', 'orange'][index]"
            >
              {{ index + 1 }}
            </UBadge>
            <span v-else>{{ index + 1 }}</span>
          </div>
        </template>
        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.avatar" size="sm" />
            <div>
              <div class="font-medium text-sm">{{ row.displayName }}</div>
              <div class="text-xs text-gray-500">@{{ row.username }}</div>
            </div>
          </div>
        </template>
        <template #consecutiveDays-data="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-semibold">{{ row.consecutiveDays }} 天</span>
            <UIcon
              v-if="row.consecutiveDays >= 30"
              name="i-heroicons-fire"
              class="text-orange-500"
            />
          </div>
        </template>
        <template #totalPoints-data="{ row }">
          <span class="font-semibold text-green-600">{{ row.totalPoints }}</span>
        </template>
      </UTable>
    </UCard>

    <!-- 签到时段分析 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">签到时段分布</h3>
        </template>
        <div class="space-y-2">
          <div v-for="period in periodData" :key="period.time" class="flex items-center justify-between">
            <span class="text-sm text-gray-600">{{ period.time }}</span>
            <div class="flex items-center gap-2 flex-1 ml-4">
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-blue-500 h-2 rounded-full"
                  :style="{ width: `${period.percentage}%` }"
                />
              </div>
              <span class="text-sm font-semibold w-20 text-right">
                {{ period.count }} ({{ period.percentage }}%)
              </span>
            </div>
          </div>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">积分发放统计</h3>
        </template>
        <div class="space-y-3">
          <div v-for="day in rewardDistribution" :key="day.day" class="flex justify-between items-center">
            <span class="text-sm text-gray-600">第{{ day.day }}天</span>
            <div class="text-right">
              <div class="font-semibold text-green-600">{{ day.points }} 积分</div>
              <div class="text-xs text-gray-500">发放 {{ day.count }} 次</div>
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const stats = ref({
  todayCount: 1234,
  todayRate: 35.6,
  monthCount: 28500,
  monthGrowth: 12.5,
  consecutive7Days: 456,
  consecutive30Days: 89,
  activeUsers: 3467,
  totalPointsEarned: 85600
})

const consecutiveDistribution = ref([
  { days: 1, label: '1天', count: 1200, percentage: 34.6, color: 'text-gray-600' },
  { days: 2, label: '2天', count: 850, percentage: 24.5, color: 'text-gray-600' },
  { days: 3, label: '3天', count: 520, percentage: 15.0, color: 'text-blue-600' },
  { days: 4, label: '4-6天', count: 380, percentage: 11.0, color: 'text-blue-600' },
  { days: 7, label: '7-14天', count: 280, percentage: 8.1, color: 'text-green-600' },
  { days: 15, label: '15-29天', count: 148, percentage: 4.3, color: 'text-green-600' },
  { days: 30, label: '30天+', count: 89, percentage: 2.6, color: 'text-purple-600' }
])

const topUsersColumns = [
  { key: 'rank', label: '排名' },
  { key: 'user', label: '用户' },
  { key: 'totalSignIns', label: '总签到次数' },
  { key: 'consecutiveDays', label: '当前连续' },
  { key: 'totalPoints', label: '累计积分' },
  { key: 'lastSignIn', label: '最后签到' }
]

const topUsers = ref([
  {
    avatar: '',
    displayName: '张三',
    username: 'zhangsan',
    totalSignIns: 365,
    consecutiveDays: 365,
    totalPoints: 6570,
    lastSignIn: '2小时前'
  }
])

const periodData = ref([
  { time: '00:00-06:00', count: 120, percentage: 10 },
  { time: '06:00-09:00', count: 350, percentage: 28 },
  { time: '09:00-12:00', count: 280, percentage: 23 },
  { time: '12:00-14:00', count: 180, percentage: 15 },
  { time: '14:00-18:00', count: 150, percentage: 12 },
  { time: '18:00-22:00', count: 120, percentage: 10 },
  { time: '22:00-24:00', count: 34, percentage: 2 }
])

const rewardDistribution = ref([
  { day: 1, points: 1, count: 1200 },
  { day: 2, points: 2, count: 850 },
  { day: 3, points: 3, count: 520 },
  { day: 4, points: 4, count: 380 },
  { day: 5, points: 5, count: 280 },
  { day: 6, points: 6, count: 180 },
  { day: 7, points: 10, count: 120 }
])
</script>
