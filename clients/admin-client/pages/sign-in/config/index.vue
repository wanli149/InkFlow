<template>
  <div class="sign-in-config-page">
    <PageHeader
      title="签到奖励配置"
      description="配置签到奖励规则和连续签到奖励"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 当前配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">当前奖励规则</h3>
        </template>

        <div v-if="currentConfig" class="space-y-4">
          <!-- 连续签到奖励 -->
          <div class="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <h4 class="font-medium mb-3">连续签到奖励</h4>
            <div class="grid grid-cols-4 gap-2">
              <div
                v-for="(reward, day) in currentConfig.dailyRewards.slice(0, 7)"
                :key="day"
                class="text-center p-2 bg-white rounded"
              >
                <div class="text-xs text-gray-500">第{{ day + 1 }}天</div>
                <div class="font-semibold text-green-600">+{{ reward }}</div>
              </div>
            </div>
            <div class="mt-2 text-xs text-gray-500 text-center">
              第8天重新开始循环
            </div>
          </div>

          <!-- 里程碑奖励 -->
          <div v-if="currentConfig.milestones?.length > 0" class="p-4 bg-yellow-50 rounded-lg">
            <h4 class="font-medium mb-3">里程碑奖励</h4>
            <div class="space-y-2">
              <div
                v-for="milestone in currentConfig.milestones"
                :key="milestone.days"
                class="flex justify-between items-center text-sm"
              >
                <span class="text-gray-600">连续签到 {{ milestone.days }} 天</span>
                <span class="font-semibold text-yellow-600">
                  额外 +{{ milestone.bonus }} 积分
                </span>
              </div>
            </div>
          </div>

          <!-- 时间限制 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-medium mb-3">签到限制</h4>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">签到时间段:</span>
                <span class="font-semibold">
                  {{ currentConfig.startTime }} - {{ currentConfig.endTime }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">允许补签:</span>
                <span class="font-semibold">
                  {{ currentConfig.allowMakeup ? '是' : '否' }}
                </span>
              </div>
              <div v-if="currentConfig.allowMakeup" class="flex justify-between">
                <span class="text-gray-600">补签消耗:</span>
                <span class="font-semibold text-red-600">
                  {{ currentConfig.makeupCost }} 积分/次
                </span>
              </div>
            </div>
          </div>
        </div>
      </UCard>

      <!-- 修改配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">修改奖励规则</h3>
        </template>

        <div class="space-y-4">
          <!-- 每日奖励设置 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">每日奖励（积分）</h4>
            <div class="grid grid-cols-4 gap-2">
              <UFormGroup
                v-for="day in 7"
                :key="day"
                :label="`第${day}天`"
              >
                <UInput
                  v-model.number="form.dailyRewards[day - 1]"
                  type="number"
                  min="0"
                  size="sm"
                />
              </UFormGroup>
            </div>
            <div class="text-xs text-gray-500">
              第8天将重新开始循环
            </div>
          </div>

          <UDivider />

          <!-- 里程碑奖励 -->
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <h4 class="font-medium text-sm">里程碑奖励</h4>
              <UButton
                icon="i-heroicons-plus"
                size="xs"
                label="添加"
                @click="addMilestone"
              />
            </div>
            <div
              v-for="(milestone, index) in form.milestones"
              :key="index"
              class="flex gap-2 items-end"
            >
              <UFormGroup label="连续天数" class="flex-1">
                <UInput
                  v-model.number="milestone.days"
                  type="number"
                  min="1"
                  size="sm"
                />
              </UFormGroup>
              <UFormGroup label="额外奖励" class="flex-1">
                <UInput
                  v-model.number="milestone.bonus"
                  type="number"
                  min="0"
                  size="sm"
                />
              </UFormGroup>
              <UButton
                icon="i-heroicons-trash"
                size="sm"
                color="red"
                variant="ghost"
                @click="removeMilestone(index)"
              />
            </div>
          </div>

          <UDivider />

          <!-- 签到时间限制 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">签到时间限制</h4>
            <div class="grid grid-cols-2 gap-2">
              <UFormGroup label="开始时间">
                <UInput
                  v-model="form.startTime"
                  type="time"
                  size="sm"
                />
              </UFormGroup>
              <UFormGroup label="结束时间">
                <UInput
                  v-model="form.endTime"
                  type="time"
                  size="sm"
                />
              </UFormGroup>
            </div>
            <div class="text-xs text-gray-500">
              设置为 00:00 - 23:59 表示全天可签到
            </div>
          </div>

          <UDivider />

          <!-- 补签设置 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm">补签设置</h4>
            <UFormGroup label="允许补签">
              <UToggle
                v-model="form.allowMakeup"
                on-icon="i-heroicons-check"
                off-icon="i-heroicons-x-mark"
              />
            </UFormGroup>
            <UFormGroup v-if="form.allowMakeup" label="补签消耗（积分/次）">
              <UInput
                v-model.number="form.makeupCost"
                type="number"
                min="0"
              />
              <template #help>
                用户需要消耗积分才能补签
              </template>
            </UFormGroup>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-2">
            <UButton
              label="保存配置"
              :disabled="!canSubmit"
              :loading="submitting"
              @click="submitConfig"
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
    </div>

    <!-- 特殊日期奖励 -->
    <UCard class="mt-6">
      <template #header>
        <div class="flex justify-between items-center">
          <h3 class="font-semibold">特殊日期奖励</h3>
          <UButton
            icon="i-heroicons-plus"
            label="添加特殊日期"
            size="sm"
            @click="showSpecialDateModal = true"
          />
        </div>
      </template>

      <UTable
        :rows="specialDates"
        :columns="specialDateColumns"
      >
        <template #date-data="{ row }">
          <span class="font-medium">{{ formatDate(row.date) }}</span>
        </template>

        <template #bonus-data="{ row }">
          <span class="font-semibold text-green-600">+{{ row.bonus }} 积分</span>
        </template>

        <template #isActive-data="{ row }">
          <UBadge :color="row.isActive ? 'green' : 'gray'">
            {{ row.isActive ? '启用' : '禁用' }}
          </UBadge>
        </template>

        <template #actions-data="{ row }">
          <div class="flex gap-2">
            <UButton
              icon="i-heroicons-pencil"
              size="sm"
              color="gray"
              variant="ghost"
              @click="editSpecialDate(row)"
            />
            <UButton
              icon="i-heroicons-trash"
              size="sm"
              color="red"
              variant="ghost"
              @click="deleteSpecialDate(row.id)"
            />
          </div>
        </template>
      </UTable>
    </UCard>

    <!-- 历史配置 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">历史配置记录</h3>
      </template>

      <UTable
        :rows="history"
        :columns="historyColumns"
        :loading="loadingHistory"
      >
        <template #rewards-data="{ row }">
          <div class="text-sm">
            {{ row.dailyRewards.join(', ') }}
          </div>
        </template>

        <template #isActive-data="{ row }">
          <UBadge :color="row.isActive ? 'green' : 'gray'">
            {{ row.isActive ? '生效中' : '已停用' }}
          </UBadge>
        </template>

        <template #createdAt-data="{ row }">
          <span class="text-sm text-gray-500">
            {{ formatDate(row.createdAt) }}
          </span>
        </template>
      </UTable>
    </UCard>

    <!-- 特殊日期对话框 -->
    <UModal v-model="showSpecialDateModal">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">
            {{ editingSpecialDate ? '编辑特殊日期' : '添加特殊日期' }}
          </h3>
        </template>

        <div class="space-y-4">
          <UFormGroup label="日期" required>
            <UInput
              v-model="specialDateForm.date"
              type="date"
            />
          </UFormGroup>

          <UFormGroup label="名称" required>
            <UInput
              v-model="specialDateForm.name"
              placeholder="例如：春节、国庆节"
            />
          </UFormGroup>

          <UFormGroup label="额外奖励（积分）" required>
            <UInput
              v-model.number="specialDateForm.bonus"
              type="number"
              min="0"
            />
          </UFormGroup>

          <UFormGroup label="描述">
            <UTextarea
              v-model="specialDateForm.description"
              :rows="2"
            />
          </UFormGroup>
        </div>

        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              label="取消"
              color="gray"
              @click="showSpecialDateModal = false"
            />
            <UButton
              label="保存"
              @click="saveSpecialDate"
            />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
// TODO: 实现签到奖励配置逻辑
const currentConfig = ref({
  dailyRewards: [1, 2, 3, 4, 5, 6, 10],
  milestones: [
    { days: 30, bonus: 50 },
    { days: 100, bonus: 200 }
  ],
  startTime: '00:00',
  endTime: '23:59',
  allowMakeup: false,
  makeupCost: 5
})

const form = ref<{
  dailyRewards: number[]
  milestones: Array<{ days: number; bonus: number }>
  startTime: string
  endTime: string
  allowMakeup: boolean
  makeupCost: number
}>({
  dailyRewards: [1, 2, 3, 4, 5, 6, 10],
  milestones: [],
  startTime: '00:00',
  endTime: '23:59',
  allowMakeup: false,
  makeupCost: 5
})

const submitting = ref(false)
const loadingHistory = ref(false)
const showSpecialDateModal = ref(false)
const editingSpecialDate = ref(null)

const specialDateForm = ref({
  date: '',
  name: '',
  bonus: 0,
  description: ''
})

const specialDateColumns = [
  { key: 'date', label: '日期' },
  { key: 'name', label: '名称' },
  { key: 'bonus', label: '额外奖励' },
  { key: 'description', label: '描述' },
  { key: 'isActive', label: '状态' },
  { key: 'actions', label: '操作' }
]

const historyColumns = [
  { key: 'name', label: '配置名称' },
  { key: 'rewards', label: '每日奖励' },
  { key: 'isActive', label: '状态' },
  { key: 'createdAt', label: '创建时间' }
]

const specialDates = ref([])
const history = ref([])

const canSubmit = computed(() => {
  return form.value.dailyRewards.every(r => r >= 0) &&
         form.value.startTime &&
         form.value.endTime
})

const resetForm = () => {
  form.value = JSON.parse(JSON.stringify(currentConfig.value))
}

const addMilestone = () => {
  form.value.milestones.push({ days: 0, bonus: 0 })
}

const removeMilestone = (index: number) => {
  form.value.milestones.splice(index, 1)
}

const submitConfig = async () => {
  if (!canSubmit.value) return
  
  submitting.value = true
  try {
    // TODO: 调用 API 保存配置
    // await updateSignInConfig(form.value)
  } finally {
    submitting.value = false
  }
}

const editSpecialDate = (date: any) => {
  editingSpecialDate.value = date
  specialDateForm.value = { ...date }
  showSpecialDateModal.value = true
}

const saveSpecialDate = async () => {
  // TODO: 保存特殊日期
  showSpecialDateModal.value = false
}

const deleteSpecialDate = async (id: string) => {
  // TODO: 删除特殊日期
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 初始化表单
onMounted(() => {
  resetForm()
})
</script>
