<template>
  <div class="points-adjust-page">
    <PageHeader
      title="手动调整积分"
      description="管理员可以手动增加或减少用户积分"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 调整积分表单 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">调整用户积分</h3>
        </template>

        <div class="space-y-4">
          <!-- 搜索用户 -->
          <UFormGroup label="选择用户" required>
            <UInput
              v-model="searchQuery"
              icon="i-heroicons-magnifying-glass"
              placeholder="搜索用户名或邮箱..."
              @input="searchUsers"
            />
            <div v-if="searchResults.length > 0" class="mt-2 border rounded-lg divide-y">
              <div
                v-for="user in searchResults"
                :key="user.id"
                class="p-3 hover:bg-gray-50 cursor-pointer"
                @click="selectUser(user)"
              >
                <div class="flex items-center gap-3">
                  <UAvatar :src="user.avatar" size="sm" />
                  <div class="flex-1">
                    <div class="font-medium">{{ user.displayName }}</div>
                    <div class="text-sm text-gray-500">@{{ user.username }}</div>
                  </div>
                  <div class="text-sm">
                    <div class="text-gray-500">当前积分</div>
                    <div class="font-semibold">{{ user.points }}</div>
                  </div>
                </div>
              </div>
            </div>
          </UFormGroup>

          <!-- 已选用户 -->
          <div v-if="selectedUser" class="p-4 bg-blue-50 rounded-lg">
            <div class="flex items-center gap-3">
              <UAvatar :src="selectedUser.avatar" />
              <div class="flex-1">
                <div class="font-semibold">{{ selectedUser.displayName }}</div>
                <div class="text-sm text-gray-600">@{{ selectedUser.username }}</div>
              </div>
              <UButton
                icon="i-heroicons-x-mark"
                size="xs"
                color="gray"
                variant="ghost"
                @click="clearSelection"
              />
            </div>
            <div class="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <div class="text-gray-600">当前积分</div>
                <div class="font-semibold text-lg">{{ selectedUser.points }}</div>
              </div>
              <div>
                <div class="text-gray-600">累计积分</div>
                <div class="font-semibold text-lg">{{ selectedUser.totalPoints }}</div>
              </div>
              <div>
                <div class="text-gray-600">付费用户</div>
                <div class="font-semibold text-lg">
                  {{ selectedUser.isPaidUser ? '是' : '否' }}
                </div>
              </div>
            </div>
          </div>

          <!-- 调整类型 -->
          <UFormGroup label="调整类型" required>
            <URadioGroup
              v-model="adjustType"
              :options="adjustTypeOptions"
            />
          </UFormGroup>

          <!-- 调整数量 -->
          <UFormGroup label="调整数量" required>
            <UInput
              v-model.number="adjustAmount"
              type="number"
              placeholder="输入积分数量"
              :min="1"
            />
            <template #help>
              <span v-if="adjustType === 'add'" class="text-green-600">
                调整后积分: {{ selectedUser ? selectedUser.points + adjustAmount : 0 }}
              </span>
              <span v-else class="text-red-600">
                调整后积分: {{ selectedUser ? Math.max(0, selectedUser.points - adjustAmount) : 0 }}
              </span>
            </template>
          </UFormGroup>

          <!-- 调整原因 -->
          <UFormGroup label="调整原因" required>
            <UTextarea
              v-model="adjustReason"
              placeholder="请输入调整原因，此信息将记录在积分交易历史中"
              :rows="3"
            />
          </UFormGroup>

          <!-- 操作按钮 -->
          <div class="flex gap-2">
            <UButton
              label="确认调整"
              :disabled="!canSubmit"
              :loading="submitting"
              @click="submitAdjustment"
            />
            <UButton
              label="重置"
              color="gray"
              variant="outline"
              @click="resetForm"
            />
          </div>
        </div>
      </UCard>

      <!-- 最近调整记录 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">最近调整记录</h3>
        </template>

        <div class="space-y-3">
          <div
            v-for="record in recentRecords"
            :key="record.id"
            class="p-3 border rounded-lg"
          >
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-center gap-2">
                <UAvatar :src="record.user?.avatar" size="sm" />
                <div>
                  <div class="font-medium text-sm">{{ record.user?.displayName }}</div>
                  <div class="text-xs text-gray-500">@{{ record.user?.username }}</div>
                </div>
              </div>
              <UBadge :color="record.amount > 0 ? 'green' : 'red'">
                {{ record.amount > 0 ? '+' : '' }}{{ record.amount }}
              </UBadge>
            </div>
            <div class="text-sm text-gray-600 mb-1">
              {{ record.reason }}
            </div>
            <div class="flex items-center justify-between text-xs text-gray-500">
              <span>余额: {{ record.balance }}</span>
              <span>{{ formatDate(record.createdAt) }}</span>
            </div>
          </div>

          <div v-if="recentRecords.length === 0" class="text-center py-8 text-gray-400">
            暂无调整记录
          </div>
        </div>
      </UCard>
    </div>

    <!-- 操作日志 -->
    <UCard class="mt-6">
      <template #header>
        <div class="flex justify-between items-center">
          <h3 class="font-semibold">操作日志</h3>
          <UButton
            icon="i-heroicons-arrow-down-tray"
            label="导出日志"
            size="sm"
            variant="outline"
            @click="exportLogs"
          />
        </div>
      </template>

      <UTable
        :rows="logs"
        :columns="logColumns"
        :loading="loadingLogs"
      >
        <template #admin-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.admin?.avatar" size="xs" />
            <span class="text-sm">{{ row.admin?.displayName }}</span>
          </div>
        </template>

        <template #user-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.user?.avatar" size="xs" />
            <span class="text-sm">{{ row.user?.displayName }}</span>
          </div>
        </template>

        <template #amount-data="{ row }">
          <span :class="row.amount > 0 ? 'text-green-600' : 'text-red-600'" class="font-semibold">
            {{ row.amount > 0 ? '+' : '' }}{{ row.amount }}
          </span>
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
          共 {{ logPagination.total }} 条记录
        </div>
        <UPagination
          v-model="logPagination.page"
          :total="logPagination.total"
          :page-count="logPagination.pageSize"
        />
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { usePointsAdmin } from '~/composables/usePointsAdmin'
import { useToast } from '~/composables/useToast'

const { adjustUserPoints, getPointsTransactions } = usePointsAdmin()
const { mutate: adjustPoints } = adjustUserPoints()
const toast = useToast()

const searchQuery = ref('')
const searchResults = ref<any[]>([])
const selectedUser = ref<any>(null)
const adjustType = ref('add')
const adjustAmount = ref(0)
const adjustReason = ref('')
const submitting = ref(false)

const adjustTypeOptions = [
  { label: '增加积分', value: 'add' },
  { label: '减少积分', value: 'subtract' }
]

// 查询最近的管理员调整记录
const { result: recentResult, refetch: refetchRecent } = getPointsTransactions({
  limit: 10,
  offset: 0,
  type: 'ADMIN_ADJUST'
})

const recentRecords = computed(() => recentResult.value?.pointsTransactions || [])

// 查询操作日志（所有管理员调整记录）
const logPagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const logVariables = computed(() => ({
  limit: logPagination.value.pageSize,
  offset: (logPagination.value.page - 1) * logPagination.value.pageSize,
  type: 'ADMIN_ADJUST'
}))

const { result: logsResult, loading: loadingLogs, refetch: refetchLogs } = getPointsTransactions(logVariables)

const logs = computed(() => logsResult.value?.pointsTransactions || [])

// 更新日志总数
watch(logsResult, (newResult) => {
  if (newResult?.pointsTransactions) {
    logPagination.value.total = newResult.pointsTransactions.length
  }
})

const logColumns = [
  { key: 'user', label: '目标用户' },
  { key: 'amount', label: '调整数量' },
  { key: 'reason', label: '调整原因' },
  { key: 'createdAt', label: '操作时间' }
]

const canSubmit = computed(() => {
  return selectedUser.value && adjustAmount.value > 0 && adjustReason.value.trim()
})

const searchUsers = debounce(async () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    return
  }
  
  // TODO: 实现用户搜索 API
  // 这里需要一个搜索用户的 API
  // const { data } = await searchUsersAPI(searchQuery.value)
  // searchResults.value = data
  
  // 临时模拟数据
  searchResults.value = []
}, 300)

const selectUser = (user: any) => {
  selectedUser.value = user
  searchResults.value = []
  searchQuery.value = ''
}

const clearSelection = () => {
  selectedUser.value = null
}

const resetForm = () => {
  selectedUser.value = null
  adjustType.value = 'add'
  adjustAmount.value = 0
  adjustReason.value = ''
  searchQuery.value = ''
  searchResults.value = []
}

const submitAdjustment = async () => {
  if (!canSubmit.value) return
  
  submitting.value = true
  try {
    // 计算实际调整数量（减少时为负数）
    const actualAmount = adjustType.value === 'add' ? adjustAmount.value : -adjustAmount.value
    
    // 调用 API 调整积分
    const result = await adjustPoints({
      userId: selectedUser.value.id,
      amount: actualAmount,
      reason: adjustReason.value
    })
    const data = result?.data
    
    if (data?.adjustUserPoints?.success) {
      toast.success(`积分调整成功！新余额: ${data.adjustUserPoints.newBalance}`)
      
      // 重置表单
      resetForm()
      
      // 刷新记录
      await refetchRecent()
      await refetchLogs()
    } else {
      toast.error('积分调整失败')
    }
  } catch (error: any) {
    console.error('调整积分失败:', error)
    toast.error(error.message || '调整积分失败')
  } finally {
    submitting.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const exportLogs = () => {
  // 导出为 CSV
  const headers = ['目标用户', '调整数量', '调整原因', '操作时间']
  const rows = logs.value.map((log: any) => [
    log.user?.displayName || log.user?.username,
    log.amount,
    log.reason,
    formatDate(log.createdAt)
  ])
  
  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `积分调整日志_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}

// 防抖函数
function debounce(fn: Function, delay: number) {
  let timer: any
  return (...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
</script>
