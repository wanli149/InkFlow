<template>
  <div class="points-config-page">
    <PageHeader
      title="积分兑换比例配置"
      description="设置积分与人民币的兑换比例，影响积分套餐定价"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 当前配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">当前兑换比例</h3>
        </template>

        <div v-if="currentConfig" class="space-y-6">
          <!-- 比例展示 -->
          <div class="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div class="text-center">
              <div class="text-sm text-gray-600 mb-2">当前兑换比例</div>
              <div class="text-4xl font-bold text-blue-600 mb-2">
                1 积分 = ¥{{ currentConfig.exchangeRate }}
              </div>
              <div class="text-sm text-gray-500">
                生效时间: {{ formatDate(currentConfig.effectiveAt) }}
              </div>
            </div>
          </div>

          <!-- 示例计算 -->
          <div class="space-y-3">
            <h4 class="font-medium text-sm text-gray-700">兑换示例</h4>
            <div class="grid grid-cols-2 gap-3">
              <div class="p-3 bg-gray-50 rounded">
                <div class="text-xs text-gray-500">10 积分</div>
                <div class="font-semibold">¥{{ (10 * currentConfig.exchangeRate).toFixed(2) }}</div>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <div class="text-xs text-gray-500">100 积分</div>
                <div class="font-semibold">¥{{ (100 * currentConfig.exchangeRate).toFixed(2) }}</div>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <div class="text-xs text-gray-500">500 积分</div>
                <div class="font-semibold">¥{{ (500 * currentConfig.exchangeRate).toFixed(2) }}</div>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <div class="text-xs text-gray-500">1000 积分</div>
                <div class="font-semibold">¥{{ (1000 * currentConfig.exchangeRate).toFixed(2) }}</div>
              </div>
            </div>
          </div>

          <!-- 影响说明 -->
          <UAlert
            icon="i-heroicons-information-circle"
            color="blue"
            variant="soft"
            title="配置说明"
            description="修改兑换比例后，新创建的积分套餐将使用新比例计算价格。已存在的套餐价格不会自动更新。"
          />
        </div>
      </UCard>

      <!-- 修改配置 -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">修改兑换比例</h3>
        </template>

        <div class="space-y-4">
          <UFormGroup label="新的兑换比例" required>
            <UInput
              v-model.number="newExchangeRate"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.90"
            >
              <template #leading>
                <span class="text-gray-500">1 积分 = ¥</span>
              </template>
            </UInput>
            <template #help>
              推荐设置为 0.80 - 1.00 之间，给用户一定的优惠
            </template>
          </UFormGroup>

          <!-- 实时预览 -->
          <div v-if="newExchangeRate > 0" class="p-4 bg-blue-50 rounded-lg">
            <div class="text-sm font-medium mb-2">新比例预览</div>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>10 积分 = ¥{{ (10 * newExchangeRate).toFixed(2) }}</div>
              <div>100 积分 = ¥{{ (100 * newExchangeRate).toFixed(2) }}</div>
              <div>500 积分 = ¥{{ (500 * newExchangeRate).toFixed(2) }}</div>
              <div>1000 积分 = ¥{{ (1000 * newExchangeRate).toFixed(2) }}</div>
            </div>
          </div>

          <!-- 生效时间 -->
          <UFormGroup label="生效时间" required>
            <URadioGroup
              v-model="effectiveType"
              :options="effectiveTypeOptions"
            />
          </UFormGroup>

          <UFormGroup v-if="effectiveType === 'scheduled'" label="指定时间">
            <UInput
              v-model="scheduledTime"
              type="datetime-local"
            />
          </UFormGroup>

          <!-- 修改原因 -->
          <UFormGroup label="修改原因" required>
            <UTextarea
              v-model="changeReason"
              placeholder="请说明修改兑换比例的原因"
              :rows="3"
            />
          </UFormGroup>

          <!-- 确认提示 -->
          <UAlert
            v-if="showWarning"
            icon="i-heroicons-exclamation-triangle"
            color="orange"
            variant="soft"
            title="重要提示"
            description="修改兑换比例会影响后续的积分套餐定价，请谨慎操作。建议在低峰期进行修改。"
          />

          <!-- 操作按钮 -->
          <div class="flex gap-2">
            <UButton
              label="确认修改"
              :disabled="!canSubmit"
              :loading="submitting"
              @click="submitChange"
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

    <!-- 历史记录 -->
    <UCard class="mt-6">
      <template #header>
        <h3 class="font-semibold">历史配置记录</h3>
      </template>

      <UTable
        :rows="history"
        :columns="historyColumns"
        :loading="loadingHistory"
      >
        <template #exchangeRate-data="{ row }">
          <span class="font-semibold">1 积分 = ¥{{ row.exchangeRate }}</span>
        </template>

        <template #effectiveAt-data="{ row }">
          <span class="text-sm">{{ formatDate(row.effectiveAt) }}</span>
        </template>

        <template #createdBy-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :src="row.createdBy?.avatar" size="xs" />
            <span class="text-sm">{{ row.createdBy?.displayName }}</span>
          </div>
        </template>

        <template #status-data="{ row }">
          <UBadge :color="row.isActive ? 'green' : 'gray'">
            {{ row.isActive ? '生效中' : '已过期' }}
          </UBadge>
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { usePointsAdmin } from '~/composables/usePointsAdmin'
import { useToast } from '~/composables/useToast'

const { getPointsExchangeConfig, updatePointsExchangeConfig } = usePointsAdmin()
const { mutate: updateConfig } = updatePointsExchangeConfig()
const toast = useToast()

// 查询当前配置
const { result: configResult, loading: loadingConfig, refetch: refetchConfig } = getPointsExchangeConfig()

const currentConfig = computed(() => configResult.value?.pointsExchangeConfig || null)

const newExchangeRate = ref(0)
const effectiveType = ref('immediate')
const scheduledTime = ref('')
const changeReason = ref('')
const submitting = ref(false)
const loadingHistory = ref(false)
const showWarning = ref(false)

const effectiveTypeOptions = [
  { label: '立即生效', value: 'immediate' },
  { label: '指定时间生效', value: 'scheduled' }
]

const historyColumns = [
  { key: 'exchangeRate', label: '兑换比例' },
  { key: 'effectiveAt', label: '生效时间' },
  { key: 'createdBy', label: '操作人' },
  { key: 'reason', label: '修改原因' },
  { key: 'status', label: '状态' },
  { key: 'actions', label: '操作' }
]

const history = ref([])

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const canSubmit = computed(() => {
  return newExchangeRate.value > 0 && 
         changeReason.value.trim() &&
         (effectiveType.value === 'immediate' || scheduledTime.value)
})

watch(newExchangeRate, (val) => {
  showWarning.value = val > 0 && Math.abs(val - currentConfig.value.exchangeRate) > 0.1
})

const resetForm = () => {
  newExchangeRate.value = 0
  effectiveType.value = 'immediate'
  scheduledTime.value = ''
  changeReason.value = ''
  showWarning.value = false
}

const submitChange = async () => {
  if (!canSubmit.value) return
  
  submitting.value = true
  try {
    // 调用 API 更新兑换比例
    const result = await updateConfig({
      input: {
        exchangeRate: newExchangeRate.value,
        isActive: true
      }
    })
    const data = result?.data
    
    if (data?.updatePointsExchangeConfig) {
      toast.success('兑换比例更新成功！')
      
      // 重置表单
      resetForm()
      
      // 刷新数据
      await refetchConfig()
    } else {
      toast.error('更新失败')
    }
  } catch (error: any) {
    console.error('更新兑换比例失败:', error)
    toast.error(error.message || '更新失败')
  } finally {
    submitting.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const viewDetails = (id: string) => {
  // TODO: 查看配置详情
}
</script>
