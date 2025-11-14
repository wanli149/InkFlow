<template>
  <div class="sign-in-records-page">
    <PageHeader
      title="签到记录"
      description="查看所有用户的签到记录和积分发放情况"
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
      <div class="mb-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <UCard>
          <div class="text-sm text-gray-500">今日签到人数</div>
          <div class="text-2xl font-bold">{{ stats.todayCount }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">连续1天</div>
          <div class="text-2xl font-bold">{{ stats.consecutive1Day }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">连续3天</div>
          <div class="text-2xl font-bold">{{ stats.consecutive3Days }}</div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">连续7天</div>
          <div class="text-2xl font-bold text-green-600">
            {{ stats.consecutive7Days }}
          </div>
        </UCard>
        <UCard>
          <div class="text-sm text-gray-500">连续30天</div>
          <div class="text-2xl font-bold text-purple-600">
            {{ stats.consecutive30Days }}
          </div>
        </UCard>
      </div>

      <!-- 签到率趋势图 -->
      <div class="mb-4">
        <h3 class="font-semibold mb-2">签到率趋势（最近30天）</h3>
        <div class="h-64 bg-gray-50 rounded flex items-center justify-center">
          <!-- TODO: 集成图表库 -->
          <span class="text-gray-400">图表占位</span>
        </div>
      </div>

      <!-- 筛选器 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UInput
          v-model="filters.username"
          icon="i-heroicons-user"
          placeholder="用户名"
        />
        <USelect
          v-model="filters.consecutiveDays"
          :options="consecutiveOptions"
          placeholder="连续天数"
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

      <!-- 签到记录列表 -->
      <UTable
        :rows="records"
        :columns="columns"
        :loading="loading"
      >
        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="sm" />
            <div>
              <div class="font-medium">{{ row.user?.displayName }}</div>
              <div class="text-sm text-gray-500">@{{ row.user?.username }}</div>
            </div>
          </div>
        </template>

        <template #signInDate-data="{ row }">
          <span class="text-sm">
            {{ formatDate(row.signInDate) }}
          </span>
        </template>

        <template #pointsEarned-data="{ row }">
          <span class="font-semibold text-green-600">
            +{{ row.pointsEarned }} 积分
          </span>
        </template>

        <template #consecutiveDays-data="{ row }">
          <div class="flex items-center gap-2">
            <UBadge :color="getConsecutiveColor(row.consecutiveDays)">
              {{ row.consecutiveDays }} 天
            </UBadge>
            <UIcon
              v-if="row.consecutiveDays >= 7"
              name="i-heroicons-fire"
              class="text-orange-500"
            />
          </div>
        </template>

        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">
            {{ formatTime(row.createdAt) }}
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

    <!-- Top 签到用户排行 -->
    <UCard class="mt-4">
      <template #header>
        <h3 class="font-semibold">Top 签到用户排行</h3>
      </template>

      <UTable
        :rows="topUsers"
        :columns="topUsersColumns"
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

        <template #consecutiveDays-data="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-semibold">{{ row.consecutiveDays }} 天</span>
            <UIcon
              v-if="row.consecutiveDays >= 7"
              name="i-heroicons-fire"
              class="text-orange-500"
            />
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
// TODO: 实现签到记录管理逻辑
const loading = ref(false)

const filters = ref({
  username: '',
  consecutiveDays: 'all',
  startDate: '',
  endDate: ''
})

const consecutiveOptions = [
  { label: '全部', value: 'all' },
  { label: '1天', value: '1' },
  { label: '3天', value: '3' },
  { label: '7天', value: '7' },
  { label: '30天', value: '30' }
]

const columns = [
  { key: 'user', label: '用户' },
  { key: 'signInDate', label: '签到日期' },
  { key: 'pointsEarned', label: '获得积分' },
  { key: 'consecutiveDays', label: '连续天数' },
  { key: 'createdAt', label: '签到时间' }
]

const topUsersColumns = [
  { key: 'rank', label: '排名' },
  { key: 'user', label: '用户' },
  { key: 'totalSignIns', label: '总签到次数' },
  { key: 'consecutiveDays', label: '当前连续' },
  { key: 'totalPoints', label: '累计积分' }
]

const stats = ref({
  todayCount: 0,
  consecutive1Day: 0,
  consecutive3Days: 0,
  consecutive7Days: 0,
  consecutive30Days: 0
})

const records = ref([])
const topUsers = ref([])

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const getConsecutiveColor = (days: number) => {
  if (days >= 30) return 'purple'
  if (days >= 7) return 'green'
  if (days >= 3) return 'blue'
  return 'gray'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('zh-CN')
}

const exportRecords = () => {
  // TODO: 导出签到记录
}
</script>
