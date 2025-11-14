<template>
  <div class="points-statistics-page">
    <PageHeader
      title="积分统计分析"
      description="查看积分系统的整体运营数据和趋势"
    />

    <!-- 概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <UCard>
        <div class="text-sm text-gray-500">总发放积分</div>
        <div class="text-2xl font-bold text-green-600">
          {{ stats.totalEarned.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.earnedGrowth > 0 ? '+' : '' }}{{ stats.earnedGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">总消耗积分</div>
        <div class="text-2xl font-bold text-red-600">
          {{ stats.totalSpent.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.spentGrowth > 0 ? '+' : '' }}{{ stats.spentGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">积分购买收入</div>
        <div class="text-2xl font-bold text-blue-600">
          ¥{{ stats.purchaseRevenue.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.revenueGrowth > 0 ? '+' : '' }}{{ stats.revenueGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">活跃用户</div>
        <div class="text-2xl font-bold">
          {{ stats.activeUsers.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          本月有积分交易的用户
        </div>
      </UCard>
    </div>

    <!-- 趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">积分流转趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <!-- TODO: 集成图表库 (Chart.js / ECharts) -->
          <span class="text-gray-400">积分发放/消耗趋势图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">积分购买收入趋势</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">收入趋势图</span>
        </div>
      </UCard>
    </div>

    <!-- 按来源统计 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">积分来源分布</h3>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <UTable :rows="sourceStats" :columns="sourceColumns">
            <template #amount-data="{ row }">
              <span class="font-semibold text-green-600">
                +{{ row.amount.toLocaleString() }}
              </span>
            </template>
            <template #percentage-data="{ row }">
              <div class="flex items-center gap-2">
                <div class="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-green-500 h-2 rounded-full"
                    :style="{ width: `${row.percentage}%` }"
                  />
                </div>
                <span class="text-sm text-gray-600">{{ row.percentage }}%</span>
              </div>
            </template>
          </UTable>
        </div>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">来源分布饼图</span>
        </div>
      </div>
    </UCard>

    <!-- 套餐销售统计 -->
    <UCard>
      <template #header>
        <h3 class="font-semibold">积分套餐销售统计</h3>
      </template>
      <UTable :rows="packageStats" :columns="packageColumns">
        <template #sales-data="{ row }">
          <span class="font-semibold">{{ row.sales }}</span>
        </template>
        <template #revenue-data="{ row }">
          <span class="font-semibold text-green-600">
            ¥{{ row.revenue.toLocaleString() }}
          </span>
        </template>
        <template #trend-data="{ row }">
          <UBadge :color="row.trend > 0 ? 'green' : 'red'">
            {{ row.trend > 0 ? '+' : '' }}{{ row.trend }}%
          </UBadge>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePointsAdmin } from '~/composables/usePointsAdmin'

const { getPointsStats } = usePointsAdmin()

// 查询积分统计数据
const statsVariables = computed(() => ({
  startDate: undefined, // 可以添加日期筛选
  endDate: undefined
}))

const { result: statsResult, loading: loadingStats } = getPointsStats(statsVariables)

const stats = computed(() => {
  const data = statsResult.value?.pointsStats
  if (!data) {
    return {
      totalEarned: 0,
      totalSpent: 0,
      purchaseRevenue: 0,
      activeUsers: 0,
      earnedGrowth: 0,
      spentGrowth: 0,
      revenueGrowth: 0
    }
  }
  
  return {
    totalEarned: data.totalIssued || 0,
    totalSpent: data.totalConsumed || 0,
    purchaseRevenue: data.totalPurchased || 0,
    activeUsers: data.totalUsers || 0,
    earnedGrowth: 0, // TODO: 计算增长率
    spentGrowth: 0,
    revenueGrowth: 0
  }
})

const sourceColumns = [
  { key: 'source', label: '来源' },
  { key: 'amount', label: '积分数量' },
  { key: 'percentage', label: '占比' }
]

const sourceStats = computed(() => {
  const data = statsResult.value?.pointsStats?.transactionsByType
  if (!data || data.length === 0) {
    return []
  }
  
  const total = data.reduce((sum: number, item: any) => sum + item.amount, 0)
  
  const typeLabels: Record<string, string> = {
    PURCHASE: '购买',
    SIGN_IN: '签到',
    INVITE: '邀请奖励',
    ADMIN_ADJUST: '管理员调整',
    REFUND: '退款'
  }
  
  return data.map((item: any) => ({
    source: typeLabels[item.type] || item.type,
    amount: item.amount,
    percentage: total > 0 ? Math.round((item.amount / total) * 100) : 0
  }))
})

const packageColumns = [
  { key: 'name', label: '套餐名称' },
  { key: 'sales', label: '销售数量' },
  { key: 'revenue', label: '销售收入' },
  { key: 'trend', label: '趋势' }
]

const packageStats = ref([
  { name: '基础包 (100积分)', sales: 450, revenue: 4050, trend: 12 },
  { name: '标准包 (500积分)', sales: 280, revenue: 11200, trend: 8 },
  { name: '超值包 (1000积分)', sales: 180, revenue: 12600, trend: 15 },
  { name: '豪华包 (5000积分)', sales: 45, revenue: 13500, trend: -5 }
])
</script>
