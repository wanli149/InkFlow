<template>
  <div class="ad-reward-config-page">
    <PageHeader
      title="广告奖励配置"
      description="配置广告观看奖励规则和限制"
    >
      <template #actions>
        <UButton
          icon="i-heroicons-plus"
          label="新增配置"
          @click="createConfig"
        />
      </template>
    </PageHeader>

    <UCard>
      <!-- 当前配置 -->
      <div v-if="currentConfig" class="mb-6 p-4 bg-blue-50 rounded-lg">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-semibold text-lg mb-2">当前生效配置</h3>
            <div class="space-y-2 text-sm">
              <div>
                <span class="text-gray-600">配置名称:</span>
                <span class="ml-2 font-medium">{{ currentConfig.name }}</span>
              </div>
              <div>
                <span class="text-gray-600">奖励类型:</span>
                <span class="ml-2 font-medium">1次免费获取资源</span>
              </div>
              <div>
                <span class="text-gray-600">观看要求:</span>
                <span class="ml-2 font-medium">{{ currentConfig.requiredDuration }} 秒</span>
              </div>
              <div>
                <span class="text-gray-600">每日上限:</span>
                <span class="ml-2 font-medium">{{ currentConfig.dailyLimit }} 次</span>
              </div>
              <div>
                <span class="text-gray-600">观看间隔:</span>
                <span class="ml-2 font-medium">{{ currentConfig.cooldownSeconds }} 秒</span>
              </div>
            </div>
          </div>
          <div class="flex gap-2">
            <UButton
              icon="i-heroicons-pencil"
              size="sm"
              @click="editConfig(currentConfig.id)"
            />
            <UButton
              icon="i-heroicons-x-mark"
              size="sm"
              color="red"
              @click="disableConfig(currentConfig.id)"
            />
          </div>
        </div>
      </div>

      <!-- 历史配置列表 -->
      <div class="mb-4">
        <h3 class="font-semibold mb-2">历史配置记录</h3>
      </div>

      <UTable
        :rows="configs"
        :columns="columns"
        :loading="loading"
      >
        <template #name-data="{ row }">
          <div>
            <div class="font-medium">{{ row.name }}</div>
            <div class="text-sm text-gray-500">
              创建于 {{ formatDate(row.createdAt) }}
            </div>
          </div>
        </template>

        <template #reward-data="{ row }">
          <div class="text-sm">
            <div>1次免费获取资源</div>
            <div class="text-gray-500">观看 {{ row.requiredDuration }} 秒</div>
          </div>
        </template>

        <template #limits-data="{ row }">
          <div class="text-sm">
            <div>每日上限: {{ row.dailyLimit }} 次</div>
            <div>间隔: {{ row.cooldownSeconds }} 秒</div>
          </div>
        </template>

        <template #isActive-data="{ row }">
          <UBadge :color="row.isActive ? 'green' : 'gray'">
            {{ row.isActive ? '生效中' : '已停用' }}
          </UBadge>
        </template>

        <template #actions-data="{ row }">
          <div class="flex gap-2">
            <UButton
              v-if="!row.isActive"
              icon="i-heroicons-check"
              size="sm"
              color="green"
              variant="ghost"
              @click="activateConfig(row.id)"
              title="启用此配置"
            />
            <UButton
              icon="i-heroicons-eye"
              size="sm"
              color="gray"
              variant="ghost"
              @click="viewDetails(row.id)"
              title="查看详情"
            />
          </div>
        </template>
      </UTable>
    </UCard>

    <!-- 配置表单对话框 -->
    <UModal v-model="showConfigModal">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">
            {{ editingConfig ? '编辑配置' : '新增配置' }}
          </h3>
        </template>

        <div class="space-y-4">
          <UFormGroup label="配置名称" required>
            <UInput v-model="form.name" placeholder="例如：默认广告奖励配置" />
          </UFormGroup>

          <UFormGroup label="最少观看时长（秒）" required>
            <UInput
              v-model.number="form.requiredDuration"
              type="number"
              placeholder="15"
            />
            <template #help>
              用户必须观看完整广告才能获得奖励
            </template>
          </UFormGroup>

          <UFormGroup label="每日观看上限（次）" required>
            <UInput
              v-model.number="form.dailyLimit"
              type="number"
              placeholder="5"
            />
            <template #help>
              每个用户每天最多可以观看广告的次数
            </template>
          </UFormGroup>

          <UFormGroup label="观看间隔（秒）" required>
            <UInput
              v-model.number="form.cooldownSeconds"
              type="number"
              placeholder="60"
            />
            <template #help>
              两次观看广告之间的最小间隔时间
            </template>
          </UFormGroup>
        </div>

        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              label="取消"
              color="gray"
              @click="showConfigModal = false"
            />
            <UButton
              label="保存"
              @click="saveConfig"
            />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAdsAdmin } from '~/composables/useAdsAdmin'
import { useToast } from '~/composables/useToast'

const { getAdRewardConfigs, updateAdRewardConfig } = useAdsAdmin()
const { mutate: updateConfig } = updateAdRewardConfig()
const toast = useToast()

const loading = ref(false)
const showConfigModal = ref(false)
const editingConfig = ref<any>(null)

// 查询广告奖励配置
const { result: configsResult, loading: loadingConfigs, refetch: refetchConfigs } = getAdRewardConfigs()

const configs = computed(() => configsResult.value?.adRewardConfigs || [])
const currentConfig = computed(() => configs.value.find((c: any) => c.isActive))

const columns = [
  { key: 'name', label: '配置名称' },
  { key: 'reward', label: '奖励设置' },
  { key: 'limits', label: '限制设置' },
  { key: 'isActive', label: '状态' },
  { key: 'actions', label: '操作' }
]

const form = ref({
  name: '',
  requiredDuration: 15,
  dailyLimit: 5,
  cooldownSeconds: 60
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const createConfig = () => {
  editingConfig.value = null
  form.value = {
    name: '',
    requiredDuration: 15,
    dailyLimit: 5,
    cooldownSeconds: 60
  }
  showConfigModal.value = true
}

const editConfig = (id: string) => {
  // TODO: 加载配置数据
  showConfigModal.value = true
}

const saveConfig = async () => {
  loading.value = true
  try {
    if (editingConfig.value) {
      // 更新配置
      await updateConfig({
        id: editingConfig.value.id,
        input: form.value
      })
      toast.success('配置更新成功')
    } else {
      // TODO: 创建新配置 API
      toast.success('配置创建成功')
    }
    
    await refetchConfigs()
    showConfigModal.value = false
  } catch (error: any) {
    console.error('保存配置失败:', error)
    toast.error(error.message || '保存失败')
  } finally {
    loading.value = false
  }
}

const activateConfig = async (id: string) => {
  loading.value = true
  try {
    await updateConfig({
      id,
      input: { isActive: true }
    })
    toast.success('配置已启用')
    await refetchConfigs()
  } catch (error: any) {
    console.error('启用配置失败:', error)
    toast.error(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}

const disableConfig = async (id: string) => {
  loading.value = true
  try {
    await updateConfig({
      id,
      input: { isActive: false }
    })
    toast.success('配置已停用')
    await refetchConfigs()
  } catch (error: any) {
    console.error('停用配置失败:', error)
    toast.error(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}

const viewDetails = (id: string) => {
  const config = configs.value.find((c: any) => c.id === id)
  if (config) {
    editingConfig.value = config
    form.value = { ...config }
    showConfigModal.value = true
  }
}
</script>
