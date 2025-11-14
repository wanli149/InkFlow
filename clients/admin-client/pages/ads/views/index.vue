<template>
  <div class="ad-views-page">
    <PageHeader
      title="广告观看记录"
      description="查看用户观看广告的详细记录和异常检测"
    >
      <template #actions>
        <UButton
          icon="i-heroicons-arrow-down-tray"
          label="导出记录"
          @click="exportRecords"
        />
      </template>
    </PageHeader>

    <UCard>
      <!-- 筛选器 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <UInput
          v-model="filters.username"
          icon="i-heroicons-user"
          placeholder="用户名"
        />
        <USelect
          v-model="filters.adSlot"
          :options="adSlotOptions"
          placeholder="广告位"
        />
        <USelect
          v-model="filters.status"
          :options="statusOptions"
          placeholder="完成状态"
        />
        <UInput
          v-model="filters.startDate"
          type="date"
          placeholder="开始日期"
        />
        <UInput
          v-model="filters.endDate"
          type="date"
          placeholder="结束日期"
        />
      </div>

      <!-- 统计卡片 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <UCard>
          <div class="text-sm text-gray-500">总观看次数</div>
          <div class="text-2xl font-bold">{{ stats.totalViews }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">完成次数</div>
          <div class="text-2xl font-bold text-green-600">
            {{ stats.completedViews }}
          </div>
          <div class="text-xs text-gray-400 mt-1">
            完成率: {{ stats.completionRate }}%
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">奖励发放</div>
          <div class="text-2xl font-bold text-blue-600">
            {{ stats.rewardsGranted }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">平均观看时长</div>
          <div class="text-2xl font-bold">
            {{ stats.avgDuration }}s
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">异常记录</div>
          <div class="text-2xl font-bold text-red-600">
            {{ stats.abnormalViews }}
          </div>
        </UCard>
      </div>

      <!-- 观看记录列表 -->
      <UTable
        :rows="records"
        :columns="columns"
        :loading="loading"
      >
        <template #user-data="{ row }">
          <div v-if="row.user" class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="sm" />
            <div>
              <div class="font-medium text-sm">{{ row.user?.displayName }}</div>
              <div class="text-xs text-gray-500">@{{ row.user?.username }}</div>
            </div>
          </div>
          <span v-else class="text-gray-400">游客</span>
        </template>

        <template #adSlot-data="{ row }">
          <div class="text-sm">
            <div class="font-medium">{{ row.adSlot?.name }}</div>
            <div class="text-gray-500">{{ row.adSlot?.position }}</div>
          </div>
        </template>

        <template #resource-data="{ row }">
          <div v-if="row.resource" class="text-sm">
            <div class="font-medium">{{ row.resource?.title }}</div>
            <div class="text-gray-500">{{ row.resource?.post?.title }}</div>
          </div>
          <span v-else class="text-gray-400">-</span>
        </template>

        <template #duration-data="{ row }">
          <div class="text-sm">
            <div>{{ row.viewDuration }}s / {{ row.requiredDuration }}s</div>
            <div class="w-full bg-gray-200 rounded-full h-1 mt-1">
              <div
                class="bg-blue-500 h-1 rounded-full"
                :style="{ width: `${Math.min(100, (row.viewDuration / row.requiredDuration) * 100)}%` }"
              />
            </div>
          </div>
        </template>

        <template #isCompleted-data="{ row }">
          <UBadge :color="row.isCompleted ? 'green' : 'gray'">
            {{ row.isCompleted ? '已完成' : '未完成' }}
          </UBadge>
        </template>

        <template #rewardGranted-data="{ row }">
          <div class="text-sm">
            <UBadge v-if="row.rewardGranted" color="green">
              已发放
            </UBadge>
            <span v-else class="text-gray-400">-</span>
          </div>
        </template>

        <template #ipAddress-data="{ row }">
          <div class="text-sm">
            <div>{{ row.ipAddress }}</div>
            <div v-if="row.isAbnormal" class="text-xs text-red-600">
              ⚠️ 异常
            </div>
          </div>
        </template>

        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">
            {{ formatDate(row.createdAt) }}
          </span>
        </template>

        <template #actions-data="{ row }">
          <UButton
            icon="i-heroicons-eye"
            size="sm"
            color="gray"
            variant="ghost"
            @click="viewDetails(row.id)"
          />
        </template>
      </UTable>

      <!-- 分页 -->
      <div class="mt-4 flex justify-between items-center">
        <div class="text-sm text-gray-500">
          共 {{ pagination.total }} 条记录
        </div>
        <UPagination
          v-model="pagination.page"
          :total="pagination.total"
          :page-count="pagination.pageSize"
        />
      </div>
    </UCard>

    <!-- 异常检测 -->
    <UCard class="mt-6">
      <template #header>
        <div class="flex justify-between items-center">
          <h3 class="font-semibold">异常观看检测</h3>
          <UButton
            label="刷新检测"
            size="sm"
            variant="outline"
            @click="refreshAbnormalDetection"
          />
        </div>
      </template>

      <UAlert
        v-if="abnormalRecords.length > 0"
        icon="i-heroicons-exclamation-triangle"
        color="orange"
        variant="soft"
        title="检测到可疑观看行为"
        description="以下用户的观看行为可能存在异常，建议进一步审查"
        class="mb-4"
      />

      <UTable :rows="abnormalRecords" :columns="abnormalColumns">
        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="sm" />
            <div>
              <div class="font-medium text-sm">{{ row.user?.displayName }}</div>
              <div class="text-xs text-gray-500">@{{ row.user?.username }}</div>
            </div>
          </div>
        </template>

        <template #reason-data="{ row }">
          <div class="space-y-1">
            <div
              v-for="(reason, index) in row.reasons"
              :key="index"
              class="text-sm text-red-600"
            >
              • {{ reason }}
            </div>
          </div>
        </template>

        <template #actions-data="{ row }">
          <div class="flex gap-2">
            <UButton
              label="查看详情"
              size="sm"
              variant="outline"
              @click="viewAbnormalDetails(row.userId)"
            />
            <UButton
              label="标记正常"
              size="sm"
              color="green"
              variant="outline"
              @click="markAsNormal(row.userId)"
            />
            <UButton
              label="封禁用户"
              size="sm"
              color="red"
              variant="outline"
              @click="banUser(row.userId)"
            />
          </div>
        </template>
      </UTable>
    </UCard>

    <!-- Top 观看用户 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">Top 观看用户（本月）</h3>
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
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAdsAdmin } from '~/composables/useAdsAdmin'
import { useToast } from '~/composables/useToast'

const { getAdViews } = useAdsAdmin()
const toast = useToast()

const loading = ref(false)

const filters = ref({
  username: '',
  adSlot: 'all',
  status: 'all',
  startDate: '',
  endDate: ''
})

const adSlotOptions = [
  { label: '全部广告位', value: 'all' },
  { label: '下载激励广告', value: 'download_reward_video' },
  { label: '首页顶部', value: 'home_top_banner' },
  { label: '文章顶部', value: 'post_top_banner' }
]

const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '已完成', value: 'completed' },
  { label: '未完成', value: 'incomplete' }
]

const columns = [
  { key: 'user', label: '用户' },
  { key: 'adSlot', label: '广告位' },
  { key: 'resource', label: '关联资源' },
  { key: 'duration', label: '观看时长' },
  { key: 'isCompleted', label: '状态' },
  { key: 'rewardGranted', label: '奖励' },
  { key: 'ipAddress', label: 'IP地址' },
  { key: 'createdAt', label: '时间' },
  { key: 'actions', label: '操作' }
]

const abnormalColumns = [
  { key: 'user', label: '用户' },
  { key: 'totalViews', label: '观看次数' },
  { key: 'completedViews', label: '完成次数' },
  { key: 'ipCount', label: 'IP数量' },
  { key: 'reason', label: '异常原因' },
  { key: 'actions', label: '操作' }
]

const topUsersColumns = [
  { key: 'rank', label: '排名' },
  { key: 'user', label: '用户' },
  { key: 'totalViews', label: '观看次数' },
  { key: 'completedViews', label: '完成次数' },
  { key: 'completionRate', label: '完成率' },
  { key: 'rewardsReceived', label: '获得奖励' }
]

// 构建查询变量
const queryVariables = computed(() => ({
  limit: pagination.value.pageSize,
  offset: (pagination.value.page - 1) * pagination.value.pageSize,
  username: filters.value.username || undefined,
  adSlot: filters.value.adSlot !== 'all' ? filters.value.adSlot : undefined,
  isCompleted: filters.value.status !== 'all' ? filters.value.status === 'completed' : undefined
}))

// 查询广告观看记录
const { result, loading: queryLoading, refetch } = getAdViews(queryVariables)

const records = computed(() => result.value?.adViews || [])

// 计算统计数据
const stats = computed(() => {
  const recs = records.value
  const totalViews = recs.length
  const completedViews = recs.filter((r: any) => r.isCompleted).length
  const rewardsGranted = recs.filter((r: any) => r.rewardGranted).length
  const avgDuration = recs.length > 0 
    ? recs.reduce((sum: number, r: any) => sum + r.viewDuration, 0) / recs.length 
    : 0
  const abnormalViews = recs.filter((r: any) => r.isAbnormal).length
  const completionRate = totalViews > 0 ? Math.round((completedViews / totalViews) * 100) : 0
  
  return {
    totalViews,
    completedViews,
    rewardsGranted,
    avgDuration: avgDuration.toFixed(1),
    abnormalViews,
    completionRate
  }
})

// 异常记录和Top用户（临时模拟）
const abnormalRecords = ref([])
const topUsers = ref([])

// 更新总数
watch(result, (newResult) => {
  if (newResult?.adViews) {
    pagination.value.total = newResult.adViews.length
  }
})

// 监听筛选条件变化
watch([filters, () => pagination.value.page], () => {
  refetch()
}, { deep: true })

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const viewDetails = (id: string) => {
  // TODO: 查看观看详情
}

const viewAbnormalDetails = (userId: string) => {
  // TODO: 查看异常详情
}

const markAsNormal = (userId: string) => {
  // TODO: 标记为正常
}

const banUser = (userId: string) => {
  // TODO: 封禁用户
}

const refreshAbnormalDetection = () => {
  // TODO: 刷新异常检测
}

const exportRecords = () => {
  // 导出为 CSV
  const headers = ['用户', '广告位', '关联资源', '观看时长', '状态', '奖励', 'IP地址', '时间']
  const rows = records.value.map((r: any) => [
    r.user?.displayName || r.user?.username || '游客',
    r.adSlot?.name,
    r.resource?.title || '-',
    `${r.viewDuration}s/${r.requiredDuration}s`,
    r.isCompleted ? '已完成' : '未完成',
    r.rewardGranted ? '已发放' : '-',
    r.ipAddress,
    formatDate(r.createdAt)
  ])
  
  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `广告观看记录_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}
</script>
