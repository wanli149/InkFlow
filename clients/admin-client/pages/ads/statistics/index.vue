<template>
  <div class="ad-statistics-page">
    <PageHeader
      title="广告统计分析"
      description="查看广告系统的整体运营数据和效果分析"
    />

    <!-- 概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <UCard>
        <div class="text-sm text-gray-500">总观看次数</div>
        <div class="text-2xl font-bold">{{ stats.totalViews.toLocaleString() }}</div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.viewsGrowth > 0 ? '+' : '' }}{{ stats.viewsGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">完成率</div>
        <div class="text-2xl font-bold text-green-600">
          {{ stats.completionRate }}%
        </div>
        <div class="text-xs text-gray-400 mt-1">
          完成 {{ stats.completedViews.toLocaleString() }} 次
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">奖励发放</div>
        <div class="text-2xl font-bold text-blue-600">
          {{ stats.rewardsGranted.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          价值约 ¥{{ (stats.rewardsGranted * 0.9).toLocaleString() }}
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">活跃用户</div>
        <div class="text-2xl font-bold">
          {{ stats.activeUsers.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          本月观看过广告的用户
        </div>
      </UCard>
    </div>

    <!-- 趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">观看趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">观看次数趋势图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">完成率趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">完成率趋势图</span>
        </div>
      </UCard>
    </div>

    <!-- 按广告位统计 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">按广告位统计</h3>
      </template>
      <UTable :rows="adSlotStats" :columns="adSlotColumns">
        <template #name-data="{ row }">
          <div>
            <div class="font-medium">{{ row.name }}</div>
            <div class="text-sm text-gray-500">{{ row.position }}</div>
          </div>
        </template>
        <template #views-data="{ row }">
          <span class="font-semibold">{{ row.views.toLocaleString() }}</span>
        </template>
        <template #completionRate-data="{ row }">
          <div class="flex items-center gap-2">
            <div class="flex-1 bg-gray-200 rounded-full h-2">
              <div
                class="bg-green-500 h-2 rounded-full"
                :style="{ width: `${row.completionRate}%` }"
              />
            </div>
            <span class="text-sm">{{ row.completionRate }}%</span>
          </div>
        </template>
        <template #rewards-data="{ row }">
          <span class="font-semibold text-blue-600">{{ row.rewards }}</span>
        </template>
        <template #avgDuration-data="{ row }">
          <span class="text-sm">{{ row.avgDuration }}s</span>
        </template>
      </UTable>
    </UCard>

    <!-- 用户行为分析 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">观看时段分布</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">24小时观看分布图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">用户留存分析</h3>
        </template>
        <div class="space-y-3">
          <div v-for="item in retentionData" :key="item.label" class="flex items-center justify-between">
            <span class="text-sm text-gray-600">{{ item.label }}</span>
            <div class="flex items-center gap-2 flex-1 ml-4">
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-purple-500 h-2 rounded-full"
                  :style="{ width: `${item.rate}%` }"
                />
              </div>
              <span class="text-sm font-semibold w-12 text-right">{{ item.rate }}%</span>
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAdsAdmin } from '~/composables/useAdsAdmin'

const { getAdStats } = useAdsAdmin()

// 查询广告统计数据
const statsVariables = computed(() => ({
  startDate: undefined, // 可以添加日期筛选
  endDate: undefined
}))

const { result: statsResult, loading: loadingStats } = getAdStats(statsVariables)

const stats = computed(() => {
  const data = statsResult.value?.adStats
  if (!data) {
    return {
      totalViews: 0,
      completedViews: 0,
      rewardsGranted: 0,
      activeUsers: 0,
      completionRate: 0,
      viewsGrowth: 0
    }
  }
  
  const completionRate = data.totalViews > 0 
    ? Math.round((data.completedViews / data.totalViews) * 100) 
    : 0
  
  return {
    totalViews: data.totalViews || 0,
    completedViews: data.completedViews || 0,
    rewardsGranted: data.rewardsGranted || 0,
    activeUsers: data.activeUsers || 0,
    completionRate,
    viewsGrowth: 0 // TODO: 计算增长率
  }
})

const adSlotColumns = [
  { key: 'name', label: '广告位' },
  { key: 'views', label: '观看次数' },
  { key: 'completionRate', label: '完成率' },
  { key: 'rewards', label: '奖励发放' },
  { key: 'avgDuration', label: '平均时长' }
]

const adSlotStats = computed(() => {
  const data = statsResult.value?.adStats?.adSlotStats
  if (!data || data.length === 0) {
    return []
  }
  
  return data.map((item: any) => ({
    name: item.slotName,
    position: item.slotPosition,
    views: item.views,
    completionRate: item.completionRate,
    rewards: item.rewards,
    avgDuration: item.avgDuration
  }))
})

const retentionData = ref([
  { label: '次日留存', rate: 65 },
  { label: '3日留存', rate: 48 },
  { label: '7日留存', rate: 35 },
  { label: '30日留存', rate: 22 }
])
</script>
