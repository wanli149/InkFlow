<template>
  <div class="invite-records-page">
    <PageHeader
      title="邀请记录"
      description="查看所有用户的邀请记录和奖励发放情况"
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
      <!-- 统计卡片 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UCard>
          <div class="text-sm text-gray-500">总邀请人数</div>
          <div class="text-2xl font-bold">{{ stats.totalInvites }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">已注册人数</div>
          <div class="text-2xl font-bold text-green-600">
            {{ stats.totalRegistered }}
          </div>
          <div class="text-sm text-gray-500">
            转化率: {{ stats.registerRate }}%
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">已付费人数</div>
          <div class="text-2xl font-bold text-blue-600">
            {{ stats.totalPaid }}
          </div>
          <div class="text-sm text-gray-500">
            转化率: {{ stats.payRate }}%
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">奖励积分总计</div>
          <div class="text-2xl font-bold text-purple-600">
            {{ stats.totalRewardPoints }}
          </div>
        </UCard>
      </div>

      <!-- 筛选器 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UInput
          v-model="filters.inviter"
          icon="i-heroicons-user"
          placeholder="邀请人用户名"
        />
        <USelect
          v-model="filters.status"
          :options="statusOptions"
          placeholder="状态筛选"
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

      <!-- 邀请记录列表 -->
      <UTable
        :rows="records"
        :columns="columns"
        :loading="loading"
      >
        <template #inviter-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.inviter?.avatar" size="sm" />
            <div>
              <div class="font-medium">{{ row.inviter?.displayName }}</div>
              <div class="text-sm text-gray-500">@{{ row.inviter?.username }}</div>
            </div>
          </div>
        </template>

        <template #invitee-data="{ row }">
          <div v-if="row.invitee" class="flex items-center gap-2">
            <UAvatar :src="row.invitee?.avatar" size="sm" />
            <div>
              <div class="font-medium">{{ row.invitee?.displayName }}</div>
              <div class="text-sm text-gray-500">@{{ row.invitee?.username }}</div>
            </div>
          </div>
          <div v-else class="text-gray-400">
            待注册
          </div>
        </template>

        <template #status-data="{ row }">
          <UBadge :color="getStatusColor(row.status)">
            {{ getStatusLabel(row.status) }}
          </UBadge>
        </template>

        <template #rewardPoints-data="{ row }">
          <div class="text-sm">
            <div class="font-semibold text-green-600">
              +{{ row.rewardPoints }} 积分
            </div>
            <div class="text-gray-500">
              {{ getRewardReason(row.status) }}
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

    <!-- Top 邀请人排行 -->
    <UCard class="mt-4">
      <template #header>
        <h3 class="font-semibold">Top 邀请人排行</h3>
      </template>

      <UTable
        :rows="topInviters"
        :columns="topInvitersColumns"
      >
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
              <div class="font-medium">{{ row.displayName }}</div>
              <div class="text-sm text-gray-500">@{{ row.username }}</div>
            </div>
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useInvitesAdmin } from '~/composables/useInvitesAdmin'

const { getInviteRecords } = useInvitesAdmin()

const loading = ref(false)

// 构建查询变量
const queryVariables = computed(() => ({
  limit: pagination.value.pageSize,
  offset: (pagination.value.page - 1) * pagination.value.pageSize,
  inviter: filters.value.inviter || undefined,
  status: filters.value.status !== 'all' ? filters.value.status : undefined
}))

// 查询邀请记录
const { result, loading: queryLoading, refetch } = getInviteRecords(queryVariables)

const records = computed(() => result.value?.inviteRecords || [])

// 计算统计数据
const stats = computed(() => {
  const recs = records.value
  const totalInvites = recs.length
  const totalRegistered = recs.filter((r: any) => r.status !== 'PENDING').length
  const totalPaid = recs.filter((r: any) => r.status === 'PAID').length
  const totalRewardPoints = recs.reduce((sum: number, r: any) => sum + (r.rewardPoints || 0), 0)
  const registerRate = totalInvites > 0 ? Math.round((totalRegistered / totalInvites) * 100) : 0
  const payRate = totalRegistered > 0 ? Math.round((totalPaid / totalRegistered) * 100) : 0
  
  return {
    totalInvites,
    totalRegistered,
    totalPaid,
    totalRewardPoints,
    registerRate,
    payRate
  }
})

const filters = ref({
  inviter: '',
  status: 'all',
  startDate: '',
  endDate: ''
})

// 监听筛选条件变化
watch([filters, () => pagination.value.page], () => {
  refetch()
}, { deep: true })

const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '待注册', value: 'PENDING' },
  { label: '已注册', value: 'REGISTERED' },
  { label: '已付费', value: 'PAID' }
]

const columns = [
  { key: 'inviter', label: '邀请人' },
  { key: 'invitee', label: '被邀请人' },
  { key: 'status', label: '状态' },
  { key: 'rewardPoints', label: '奖励积分' },
  { key: 'createdAt', label: '邀请时间' },
  { key: 'actions', label: '操作' }
]

const topInvitersColumns = [
  { key: 'rank', label: '排名' },
  { key: 'user', label: '用户' },
  { key: 'totalInvites', label: '邀请人数' },
  { key: 'registeredCount', label: '已注册' },
  { key: 'paidCount', label: '已付费' },
  { key: 'totalRewards', label: '获得奖励' }
]

const topInviters = ref([])

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: 'gray',
    REGISTERED: 'green',
    PAID: 'blue'
  }
  return colors[status] || 'gray'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: '待注册',
    REGISTERED: '已注册',
    PAID: '已付费'
  }
  return labels[status] || status
}

const getRewardReason = (status: string) => {
  const reasons: Record<string, string> = {
    PENDING: '待发放',
    REGISTERED: '注册奖励',
    PAID: '首次付费奖励'
  }
  return reasons[status] || ''
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const viewDetails = (id: string) => {
  // TODO: 查看邀请详情
}

const exportRecords = () => {
  // TODO: 导出邀请记录
}
</script>
