<template>
  <div class="resource-statistics-page">
    <PageHeader
      title="资源统计分析"
      description="查看资源系统的整体运营数据和收入分析"
    />

    <!-- 概览卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <UCard>
        <div class="text-sm text-gray-500">总资源数</div>
        <div class="text-2xl font-bold">{{ stats.totalResources }}</div>
        <div class="text-xs text-gray-400 mt-1">
          有效: {{ stats.activeResources }} | 失效: {{ stats.invalidResources }}
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">总获取次数</div>
        <div class="text-2xl font-bold text-blue-600">
          {{ stats.totalAccess.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.accessGrowth > 0 ? '+' : '' }}{{ stats.accessGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">直接付费收入</div>
        <div class="text-2xl font-bold text-green-600">
          ¥{{ stats.directRevenue.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          较上月 {{ stats.revenueGrowth > 0 ? '+' : '' }}{{ stats.revenueGrowth }}%
        </div>
      </UCard>
      <UCard>
        <div class="text-sm text-gray-500">积分消耗</div>
        <div class="text-2xl font-bold text-purple-600">
          {{ stats.pointsUsed.toLocaleString() }}
        </div>
        <div class="text-xs text-gray-400 mt-1">
          约 ¥{{ (stats.pointsUsed * 0.9).toLocaleString() }}
        </div>
      </UCard>
    </div>

    <!-- 趋势图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">资源获取趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">获取次数趋势图</span>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">收入趋势（最近30天）</h3>
        </template>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">收入趋势图</span>
        </div>
      </UCard>
    </div>

    <!-- 支付方式分布 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">支付方式分布</h3>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <UTable :rows="paymentStats" :columns="paymentColumns">
            <template #count-data="{ row }">
              <span class="font-semibold">{{ row.count }}</span>
            </template>
            <template #revenue-data="{ row }">
              <span class="font-semibold text-green-600">
                {{ row.revenue ? `¥${row.revenue.toLocaleString()}` : '-' }}
              </span>
            </template>
            <template #percentage-data="{ row }">
              <div class="flex items-center gap-2">
                <div class="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    :class="getPaymentColor(row.method)"
                    class="h-2 rounded-full"
                    :style="{ width: `${row.percentage}%` }"
                  />
                </div>
                <span class="text-sm text-gray-600">{{ row.percentage }}%</span>
              </div>
            </template>
          </UTable>
        </div>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span class="text-gray-400">支付方式饼图</span>
        </div>
      </div>
    </UCard>

    <!-- 热门资源排行 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold">热门资源 Top 10（按获取次数）</h3>
        </template>
        <UTable :rows="topResources" :columns="topResourceColumns">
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
          <template #title-data="{ row }">
            <div>
              <div class="font-medium text-sm">{{ row.title }}</div>
              <div class="text-xs text-gray-500">{{ row.postTitle }}</div>
            </div>
          </template>
          <template #accessCount-data="{ row }">
            <span class="font-semibold">{{ row.accessCount }}</span>
          </template>
          <template #revenue-data="{ row }">
            <span class="font-semibold text-green-600">
              ¥{{ row.revenue }}
            </span>
          </template>
        </UTable>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold">收入 Top 10（按收入金额）</h3>
        </template>
        <UTable :rows="topRevenueResources" :columns="topResourceColumns">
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
          <template #title-data="{ row }">
            <div>
              <div class="font-medium text-sm">{{ row.title }}</div>
              <div class="text-xs text-gray-500">{{ row.postTitle }}</div>
            </div>
          </template>
          <template #accessCount-data="{ row }">
            <span class="font-semibold">{{ row.accessCount }}</span>
          </template>
          <template #revenue-data="{ row }">
            <span class="font-semibold text-green-600">
              ¥{{ row.revenue }}
            </span>
          </template>
        </UTable>
      </UCard>
    </div>

    <!-- 按网盘平台统计 -->
    <UCard>
      <template #header>
        <h3 class="font-semibold">按网盘平台统计</h3>
      </template>
      <UTable :rows="platformStats" :columns="platformColumns">
        <template #platform-data="{ row }">
          <div class="flex items-center gap-2">
            <UIcon :name="row.icon" />
            <span>{{ row.name }}</span>
          </div>
        </template>
        <template #resourceCount-data="{ row }">
          <span class="font-semibold">{{ row.resourceCount }}</span>
        </template>
        <template #accessCount-data="{ row }">
          <span class="font-semibold">{{ row.accessCount }}</span>
        </template>
        <template #revenue-data="{ row }">
          <span class="font-semibold text-green-600">
            ¥{{ row.revenue.toLocaleString() }}
          </span>
        </template>
        <template #validRate-data="{ row }">
          <span :class="getValidRateColor(row.validRate)">
            {{ row.validRate }}%
          </span>
        </template>
        <template #avgPrice-data="{ row }">
          <span class="text-sm">¥{{ row.avgPrice }}</span>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useResourcesAdmin } from '~/composables/useResourcesAdmin'

const { getResourceStats } = useResourcesAdmin()

// 查询资源统计数据
const statsVariables = computed(() => ({
  startDate: undefined, // 可以添加日期筛选
  endDate: undefined
}))

const { result: statsResult, loading: loadingStats } = getResourceStats(statsVariables)

const stats = computed(() => {
  const data = statsResult.value?.resourceStats
  if (!data) {
    return {
      totalResources: 0,
      activeResources: 0,
      invalidResources: 0,
      totalAccess: 0,
      directRevenue: 0,
      pointsUsed: 0,
      accessGrowth: 0,
      revenueGrowth: 0
    }
  }
  
  return {
    totalResources: data.totalResources || 0,
    activeResources: data.activeResources || 0,
    invalidResources: data.invalidResources || 0,
    totalAccess: data.totalAccess || 0,
    directRevenue: data.directRevenue || 0,
    pointsUsed: data.pointsUsed || 0,
    accessGrowth: 0, // TODO: 计算增长率
    revenueGrowth: 0
  }
})

const paymentColumns = [
  { key: 'method', label: '支付方式' },
  { key: 'count', label: '次数' },
  { key: 'revenue', label: '收入' },
  { key: 'percentage', label: '占比' }
]

const paymentStats = computed(() => {
  const data = statsResult.value?.resourceStats?.paymentMethodStats
  if (!data || data.length === 0) {
    return []
  }
  
  const total = data.reduce((sum: number, item: any) => sum + item.count, 0)
  
  const methodLabels: Record<string, string> = {
    DIRECT: '直接付款',
    POINTS: '积分兑换',
    AD: '观看广告',
    FREE: '免费'
  }
  
  return data.map((item: any) => ({
    method: methodLabels[item.method] || item.method,
    count: item.count,
    revenue: item.revenue || null,
    percentage: total > 0 ? Math.round((item.count / total) * 100) : 0
  }))
})

const topResourceColumns = [
  { key: 'rank', label: '排名' },
  { key: 'title', label: '资源标题' },
  { key: 'accessCount', label: '获取次数' },
  { key: 'revenue', label: '收入' }
]

const topResources = ref([
  { title: 'Vue 3 完整教程', postTitle: 'Vue 3 从入门到精通', accessCount: 1250, revenue: 5600 },
  { title: 'React 项目源码', postTitle: 'React 实战项目', accessCount: 980, revenue: 4200 },
  { title: 'Node.js 电子书', postTitle: 'Node.js 开发指南', accessCount: 850, revenue: 3800 },
  { title: 'TypeScript 手册', postTitle: 'TypeScript 深入浅出', accessCount: 720, revenue: 3200 },
  { title: 'Docker 教程', postTitle: 'Docker 容器化实践', accessCount: 680, revenue: 2900 }
])

const topRevenueResources = ref([
  { title: 'Vue 3 完整教程', postTitle: 'Vue 3 从入门到精通', accessCount: 1250, revenue: 5600 },
  { title: 'React 项目源码', postTitle: 'React 实战项目', accessCount: 980, revenue: 4200 },
  { title: 'Node.js 电子书', postTitle: 'Node.js 开发指南', accessCount: 850, revenue: 3800 },
  { title: 'TypeScript 手册', postTitle: 'TypeScript 深入浅出', accessCount: 720, revenue: 3200 },
  { title: 'Docker 教程', postTitle: 'Docker 容器化实践', accessCount: 680, revenue: 2900 }
])

const platformColumns = [
  { key: 'platform', label: '平台' },
  { key: 'resourceCount', label: '资源数' },
  { key: 'accessCount', label: '获取次数' },
  { key: 'revenue', label: '收入' },
  { key: 'validRate', label: '有效率' },
  { key: 'avgPrice', label: '平均价格' }
]

const platformStats = computed(() => {
  const data = statsResult.value?.resourceStats?.platformStats
  if (!data || data.length === 0) {
    return []
  }
  
  const platformIcons: Record<string, string> = {
    BAIDU: 'i-simple-icons-baidu',
    ALIYUN: 'i-simple-icons-alibabacloud',
    LANZOU: 'i-heroicons-cloud',
    '123PAN': 'i-heroicons-cloud',
    QUARK: 'i-heroicons-cloud'
  }
  
  return data.map((item: any) => ({
    name: item.platformName,
    icon: platformIcons[item.platform] || 'i-heroicons-cloud',
    resourceCount: item.resourceCount,
    accessCount: item.accessCount,
    revenue: item.revenue,
    validRate: item.validRate,
    avgPrice: item.avgPrice
  }))
})

const getPaymentColor = (method: string) => {
  const colors: Record<string, string> = {
    '直接付款': 'bg-green-500',
    '积分兑换': 'bg-blue-500',
    '观看广告': 'bg-purple-500',
    '免费': 'bg-gray-500'
  }
  return colors[method] || 'bg-gray-500'
}

const getValidRateColor = (rate: number) => {
  if (rate >= 95) return 'text-green-600'
  if (rate >= 85) return 'text-yellow-600'
  return 'text-red-600'
}
</script>
