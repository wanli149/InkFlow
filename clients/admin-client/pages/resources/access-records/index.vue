<template>
  <div class="resource-access-records-page">
    <PageHeader
      title="资源获取记录"
      description="查看用户获取资源链接的详细记录"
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
        <UInput
          v-model="filters.resourceTitle"
          icon="i-heroicons-document"
          placeholder="资源标题"
        />
        <USelect
          v-model="filters.paymentMethod"
          :options="paymentMethodOptions"
          placeholder="支付方式"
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
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UCard>
          <div class="text-sm text-gray-500">总获取次数</div>
          <div class="text-2xl font-bold">{{ stats.totalAccess }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">直接付费</div>
          <div class="text-2xl font-bold text-green-600">
            ¥{{ stats.directRevenue }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">积分消耗</div>
          <div class="text-2xl font-bold text-blue-600">
            {{ stats.pointsUsed }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">广告观看</div>
          <div class="text-2xl font-bold text-purple-600">
            {{ stats.adViews }}
          </div>
        </UCard>
      </div>

      <!-- 记录列表 -->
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

        <template #resource-data="{ row }">
          <div>
            <div class="font-medium text-sm">{{ row.resource?.title }}</div>
            <div class="text-xs text-gray-500">
              {{ row.resource?.post?.title }}
            </div>
          </div>
        </template>

        <template #accessType-data="{ row }">
          <UBadge :color="row.accessType === 'FIRST_PURCHASE' ? 'green' : 'blue'">
            {{ row.accessType === 'FIRST_PURCHASE' ? '首次购买' : '重复访问' }}
          </UBadge>
        </template>

        <template #paymentMethod-data="{ row }">
          <UBadge :color="getPaymentColor(row.paymentMethod)">
            {{ getPaymentLabel(row.paymentMethod) }}
          </UBadge>
        </template>

        <template #cost-data="{ row }">
          <div class="text-sm">
            <div v-if="row.amount" class="text-green-600">¥{{ row.amount }}</div>
            <div v-if="row.pointsUsed" class="text-blue-600">{{ row.pointsUsed }} 积分</div>
            <div v-if="row.paymentMethod === 'AD'" class="text-purple-600">观看广告</div>
            <div v-if="row.paymentMethod === 'FREE'" class="text-gray-500">免费</div>
          </div>
        </template>

        <template #ipAddress-data="{ row }">
          <div class="text-sm">
            <div>{{ row.ipAddress }}</div>
            <div v-if="row.isAbnormal" class="text-xs text-red-600">
              ⚠️ 异常访问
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

    <!-- 异常访问检测 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">异常访问检测</h3>
      </template>

      <UAlert
        icon="i-heroicons-exclamation-triangle"
        color="orange"
        variant="soft"
        title="检测到可疑访问模式"
        description="以下用户的访问行为可能存在异常，建议进一步审查"
        class="mb-4"
      />

      <UTable :rows="abnormalRecords" :columns="abnormalColumns">
        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="sm" />
            <span class="text-sm">{{ row.user?.displayName }}</span>
          </div>
        </template>

        <template #reason-data="{ row }">
          <div class="text-sm text-red-600">
            {{ row.reason }}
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
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useResourcesAdmin } from '~/composables/useResourcesAdmin'
import { useToast } from '~/composables/useToast'

const { getResourceAccessRecords } = useResourcesAdmin()
const toast = useToast()

const loading = ref(false)

const filters = ref({
  username: '',
  resourceTitle: '',
  paymentMethod: 'all',
  startDate: '',
  endDate: ''
})

const paymentMethodOptions = [
  { label: '全部方式', value: 'all' },
  { label: '直接付款', value: 'DIRECT' },
  { label: '积分兑换', value: 'POINTS' },
  { label: '观看广告', value: 'AD' },
  { label: '免费', value: 'FREE' }
]

const columns = [
  { key: 'user', label: '用户' },
  { key: 'resource', label: '资源' },
  { key: 'accessType', label: '类型' },
  { key: 'paymentMethod', label: '方式' },
  { key: 'cost', label: '费用' },
  { key: 'ipAddress', label: 'IP地址' },
  { key: 'createdAt', label: '时间' },
  { key: 'actions', label: '操作' }
]

const abnormalColumns = [
  { key: 'user', label: '用户' },
  { key: 'accessCount', label: '访问次数' },
  { key: 'ipCount', label: 'IP数量' },
  { key: 'reason', label: '异常原因' },
  { key: 'actions', label: '操作' }
]

// 构建查询变量
const queryVariables = computed(() => ({
  limit: pagination.value.pageSize,
  offset: (pagination.value.page - 1) * pagination.value.pageSize,
  username: filters.value.username || undefined,
  resourceTitle: filters.value.resourceTitle || undefined,
  paymentMethod: filters.value.paymentMethod !== 'all' ? filters.value.paymentMethod : undefined
}))

// 查询访问记录
const { result, loading: queryLoading, refetch } = getResourceAccessRecords(queryVariables)

const records = computed(() => result.value?.resourceAccessRecords || [])

// 计算统计数据
const stats = computed(() => {
  const recs = records.value
  const totalAccess = recs.length
  const directRevenue = recs
    .filter((r: any) => r.paymentMethod === 'DIRECT')
    .reduce((sum: number, r: any) => sum + (r.amount || 0), 0)
  const pointsUsed = recs
    .filter((r: any) => r.paymentMethod === 'POINTS')
    .reduce((sum: number, r: any) => sum + (r.pointsUsed || 0), 0)
  const adViews = recs.filter((r: any) => r.paymentMethod === 'AD').length
  
  return {
    totalAccess,
    directRevenue,
    pointsUsed,
    adViews
  }
})

// 异常记录（临时模拟）
const abnormalRecords = ref([])

// 更新总数
watch(result, (newResult) => {
  if (newResult?.resourceAccessRecords) {
    pagination.value.total = newResult.resourceAccessRecords.length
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

const getPaymentColor = (method: string) => {
  const colors: Record<string, string> = {
    DIRECT: 'green',
    POINTS: 'blue',
    AD: 'purple',
    FREE: 'gray'
  }
  return colors[method] || 'gray'
}

const getPaymentLabel = (method: string) => {
  const labels: Record<string, string> = {
    DIRECT: '直接付款',
    POINTS: '积分兑换',
    AD: '观看广告',
    FREE: '免费'
  }
  return labels[method] || method
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const viewDetails = (id: string) => {
  // TODO: 查看记录详情
}

const viewAbnormalDetails = (userId: string) => {
  // TODO: 查看异常详情
}

const markAsNormal = (userId: string) => {
  // TODO: 标记为正常
}

const exportRecords = () => {
  // 导出为 CSV
  const headers = ['用户', '资源', '类型', '方式', '费用', 'IP地址', '时间']
  const rows = records.value.map((r: any) => [
    r.user?.displayName || r.user?.username || '游客',
    r.resource?.title,
    r.accessType === 'FIRST_PURCHASE' ? '首次购买' : '重复访问',
    getPaymentLabel(r.paymentMethod),
    r.amount ? `¥${r.amount}` : r.pointsUsed ? `${r.pointsUsed}积分` : '免费',
    r.ipAddress,
    formatDate(r.createdAt)
  ])
  
  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `资源访问记录_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}
</script>
