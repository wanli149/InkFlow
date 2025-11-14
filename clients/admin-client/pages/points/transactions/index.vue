<template>
  <div class="points-transactions-page">
    <PageHeader
      title="积分交易记录"
      description="查看所有用户的积分交易历史"
    >
      <template #actions>
        <UButton
          icon="i-heroicons-arrow-down-tray"
          label="导出记录"
          @click="exportTransactions"
        />
      </template>
    </PageHeader>

    <UCard>
      <!-- 筛选器 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UInput
          v-model="filters.userId"
          icon="i-heroicons-user"
          placeholder="用户ID或用户名"
        />
        <USelect
          v-model="filters.type"
          :options="typeOptions"
          placeholder="交易类型"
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
          <div class="text-sm text-gray-500">总发放积分</div>
          <div class="text-2xl font-bold text-green-600">
            +{{ stats.totalEarned }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">总消耗积分</div>
          <div class="text-2xl font-bold text-red-600">
            -{{ stats.totalSpent }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">净增长</div>
          <div class="text-2xl font-bold">
            {{ stats.netGrowth }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">交易笔数</div>
          <div class="text-2xl font-bold">
            {{ stats.totalCount }}
          </div>
        </UCard>
      </div>

      <!-- 交易列表 -->
      <UTable
        :rows="transactions"
        :columns="columns"
        :loading="loading"
      >
        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="sm" />
            <div>
              <div class="font-medium">{{ row.user?.displayName }}</div>
              <div class="text-sm text-gray-500">{{ row.user?.username }}</div>
            </div>
          </div>
        </template>

        <template #type-data="{ row }">
          <UBadge :color="getTypeColor(row.type)">
            {{ getTypeLabel(row.type) }}
          </UBadge>
        </template>

        <template #amount-data="{ row }">
          <span :class="row.amount > 0 ? 'text-green-600' : 'text-red-600'" class="font-semibold">
            {{ row.amount > 0 ? '+' : '' }}{{ row.amount }}
          </span>
        </template>

        <template #balance-data="{ row }">
          <span class="font-medium">{{ row.balance }}</span>
        </template>

        <template #reason-data="{ row }">
          <div class="max-w-xs truncate" :title="row.reason">
            {{ row.reason }}
          </div>
        </template>

        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">
            {{ formatDate(row.createdAt) }}
          </span>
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { usePointsAdmin } from '~/composables/usePointsAdmin'

const { getPointsTransactions } = usePointsAdmin()

const filters = ref({
  userId: '',
  type: 'all',
  startDate: '',
  endDate: ''
})

const typeOptions = [
  { label: '全部类型', value: 'all' },
  { label: '购买', value: 'PURCHASE' },
  { label: '签到', value: 'SIGN_IN' },
  { label: '邀请奖励', value: 'INVITE' },
  { label: '资源使用', value: 'RESOURCE_USE' },
  { label: '管理员调整', value: 'ADMIN_ADJUST' },
  { label: '退款', value: 'REFUND' },
  { label: '系统清零', value: 'SYSTEM_CLEAR' }
]

const columns = [
  { key: 'user', label: '用户' },
  { key: 'type', label: '类型' },
  { key: 'amount', label: '变动' },
  { key: 'balance', label: '余额' },
  { key: 'reason', label: '原因' },
  { key: 'createdAt', label: '时间' }
]

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

// 构建查询变量
const queryVariables = computed(() => ({
  limit: pagination.value.pageSize,
  offset: (pagination.value.page - 1) * pagination.value.pageSize,
  userId: filters.value.userId || undefined,
  type: filters.value.type !== 'all' ? filters.value.type : undefined
}))

// 查询交易记录
const { result, loading, error, refetch } = getPointsTransactions(queryVariables)

const transactions = computed(() => result.value?.pointsTransactions || [])

// 更新总数（从后端获取）
watch(result, (newResult) => {
  if (newResult?.pointsTransactions) {
    // 注意：这里假设后端返回了总数，如果没有，需要修改 GraphQL 查询
    // pagination.value.total = newResult.total || newResult.pointsTransactions.length
    pagination.value.total = newResult.pointsTransactions.length
  }
})

// 计算统计数据
const stats = computed(() => {
  const txs = transactions.value
  const earned = txs.filter((t: any) => t.amount > 0).reduce((sum: number, t: any) => sum + t.amount, 0)
  const spent = txs.filter((t: any) => t.amount < 0).reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0)
  
  return {
    totalEarned: earned,
    totalSpent: spent,
    netGrowth: earned - spent,
    totalCount: txs.length
  }
})

// 监听筛选条件变化
watch([filters, () => pagination.value.page], () => {
  refetch()
}, { deep: true })

// 监听错误
watch(error, (newError) => {
  if (newError) {
    console.error('加载交易记录失败:', newError)
  }
})

const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    PURCHASE: 'green',
    SIGN_IN: 'blue',
    INVITE: 'purple',
    RESOURCE_USE: 'orange',
    ADMIN_ADJUST: 'gray',
    REFUND: 'yellow',
    SYSTEM_CLEAR: 'red'
  }
  return colors[type] || 'gray'
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    PURCHASE: '购买',
    SIGN_IN: '签到',
    INVITE: '邀请',
    RESOURCE_USE: '资源使用',
    ADMIN_ADJUST: '管理员调整',
    REFUND: '退款',
    SYSTEM_CLEAR: '系统清零'
  }
  return labels[type] || type
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const exportTransactions = () => {
  // 导出为 CSV
  const headers = ['用户', '类型', '变动', '余额', '原因', '时间']
  const rows = transactions.value.map((t: any) => [
    t.user?.displayName || t.user?.username,
    getTypeLabel(t.type),
    t.amount,
    t.balance,
    t.reason,
    formatDate(t.createdAt)
  ])
  
  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `积分交易记录_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}
</script>
