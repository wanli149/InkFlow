<template>
  <div class="invite-statistics-page">
    <PageHeader
      title="邀请统计分析"
      description="查看邀请系统的整体运营数据和转化分析"
    />

    <!-- 概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <UCard>
        <div class="text-sm text-gray-500">总邀请人数</div>
        <div class="text-2xl font-bold">{{ stats.totalInvites.toLocaleString() }}</div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.invitesGrowth > 0 ? '+' : '' }}{{ stats.invitesGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">注册转化率</div>
        <div class="text-2xl font-bold text-green-600">
          {{ stats.registerRate }}%
        </div>
        <div class="text-xs text-gray-400 mt-1">
          已注册 {{ stats.totalRegistered.toLocaleString() }} 人
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">付费转化率</div>
        <div class="text-2xl font-bold text-blue-600">
          {{ stats.payRate }}%
        </div>
        <div class="text-xs text-gray-400 mt-1">
          已付费 {{ stats.totalPaid.toLocaleString() }} 人
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">奖励积分总计</div>
        <div class="text-2xl font-bold text-purple-600">
          {{ stats.totalRewardPoints.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          价值约 ¥{{ (stats.totalRewardPoints * 0.9).toLocaleString() }}
        </div>
      </UCard>
    </div>

    <!-- 趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">邀请趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">邀请/注册/付费趋势图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">转化漏斗</h3>
        </template>
        <div class="space-y-3 p-4">
          <div v-for="(stage, index) in funnelData" :key="index">
            <div class="flex justify-between text-sm mb-1">
              <span class="text-gray-600">{{ stage.label }}</span>
              <span class="font-semibold">{{ stage.count }} ({{ stage.rate }}%)</span>
            </div>
            <div class="bg-gray-200 rounded-full h-8 relative overflow-hidden">
              <div
                :class="stage.color"
                class="h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                :style="{ width: `${stage.rate}%` }"
              >
                {{ stage.rate }}%
              </div>
            </div>
          </div>
        </div>
      </UCard>
    </div>

    <!-- Top 邀请人排行 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">Top 邀请人排行（本月）</h3>
      </template>
      <UTable :rows="topInviters" :columns="topInvitersColumns">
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
        <template #registerRate-data="{ row }">
          <div class="flex items-center gap-2">
            <div class="flex-1 bg-gray-200 rounded-full h-2">
              <div
                class="bg-green-500 h-2 rounded-full"
                :style="{ width: `${row.registerRate}%` }"
              />
            </div>
            <span class="text-sm">{{ row.registerRate }}%</span>
          </div>
        </template>
        <template #payRate-data="{ row }">
          <div class="flex items-center gap-2">
            <div class="flex-1 bg-gray-200 rounded-full h-2">
              <div
                class="bg-blue-500 h-2 rounded-full"
                :style="{ width: `${row.payRate}%` }"
              />
            </div>
            <span class="text-sm">{{ row.payRate }}%</span>
          </div>
        </template>
        <template #totalRewards-data="{ row }">
          <span class="font-semibold text-purple-600">{{ row.totalRewards }}</span>
        </template>
      </UTable>
    </UCard>

    <!-- 邀请渠道分析 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">邀请来源分析</h3>
        </template>
        <div class="space-y-2">
          <div v-for="source in sourceData" :key="source.name" class="flex items-center justify-between">
            <span class="text-sm text-gray-600">{{ source.name }}</span>
            <div class="flex items-center gap-2 flex-1 ml-4">
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-blue-500 h-2 rounded-full"
                  :style="{ width: `${source.percentage}%` }"
                />
              </div>
              <span class="text-sm font-semibold w-20 text-right">
                {{ source.count }} ({{ source.percentage }}%)
              </span>
            </div>
          </div>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">奖励发放统计</h3>
        </template>
        <div class="space-y-3">
          <div v-for="reward in rewardStats" :key="reward.type" class="flex justify-between items-center">
            <span class="text-sm text-gray-600">{{ reward.type }}</span>
            <div class="text-right">
              <div class="font-semibold text-purple-600">{{ reward.points }} 积分</div>
              <div class="text-xs text-gray-500">{{ reward.count }} 次</div>
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const stats = ref({
  totalInvites: 5680,
  totalRegistered: 4250,
  totalPaid: 1280,
  totalRewardPoints: 125000,
  registerRate: 74.8,
  payRate: 22.5,
  invitesGrowth: 18.5
})

const funnelData = ref([
  { label: '邀请发送', count: 5680, rate: 100, color: 'bg-blue-500' },
  { label: '点击链接', count: 4820, rate: 85, color: 'bg-green-500' },
  { label: '完成注册', count: 4250, rate: 75, color: 'bg-yellow-500' },
  { label: '首次付费', count: 1280, rate: 23, color: 'bg-purple-500' }
])

const topInvitersColumns = [
  { key: 'rank', label: '排名' },
  { key: 'user', label: '用户' },
  { key: 'totalInvites', label: '邀请人数' },
  { key: 'registeredCount', label: '已注册' },
  { key: 'registerRate', label: '注册率' },
  { key: 'paidCount', label: '已付费' },
  { key: 'payRate', label: '付费率' },
  { key: 'totalRewards', label: '获得奖励' }
]

const topInviters = ref([
  {
    avatar: '',
    displayName: '张三',
    username: 'zhangsan',
    totalInvites: 150,
    registeredCount: 120,
    registerRate: 80,
    paidCount: 45,
    payRate: 30,
    totalRewards: 3500
  }
])

const sourceData = ref([
  { name: '直接分享', count: 2500, percentage: 44 },
  { name: '社交媒体', count: 1800, percentage: 32 },
  { name: '邮件邀请', count: 980, percentage: 17 },
  { name: '其他', count: 400, percentage: 7 }
])

const rewardStats = ref([
  { type: '注册奖励（邀请人）', points: 25000, count: 5000 },
  { type: '注册奖励（被邀请人）', points: 15000, count: 5000 },
  { type: '付费奖励（邀请人）', points: 25600, count: 1280 },
  { type: '付费奖励（被邀请人）', points: 6400, count: 1280 }
])
</script>
