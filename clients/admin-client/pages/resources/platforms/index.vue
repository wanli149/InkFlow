<template>
  <div class="platforms-page">
    <PageHeader
      title="网盘平台管理"
      description="配置支持的网盘平台和相关设置"
    >
      <template #actions>
        <UButton
          icon="i-heroicons-plus"
          label="添加平台"
          @click="showAddModal = true"
        />
      </template>
    </PageHeader>

    <!-- 平台列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
      <UCard
        v-for="platform in platforms"
        :key="platform.id"
        :class="{ 'opacity-50': !platform.isActive }"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
              <UIcon :name="platform.icon" class="text-2xl" />
            </div>
            <div>
              <h3 class="font-semibold">{{ platform.name }}</h3>
              <p class="text-sm text-gray-500">{{ platform.code }}</p>
            </div>
          </div>
          <UToggle
            v-model="platform.isActive"
            @update:model-value="togglePlatform(platform.id)"
          />
        </div>

        <div class="space-y-2 text-sm mb-4">
          <div class="flex justify-between">
            <span class="text-gray-600">资源数量:</span>
            <span class="font-semibold">{{ platform.resourceCount }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">总访问量:</span>
            <span class="font-semibold">{{ platform.totalViews }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">链接有效率:</span>
            <span class="font-semibold" :class="getValidRateColor(platform.validRate)">
              {{ platform.validRate }}%
            </span>
          </div>
        </div>

        <div class="flex gap-2">
          <UButton
            icon="i-heroicons-pencil"
            label="编辑"
            size="sm"
            variant="outline"
            block
            @click="editPlatform(platform)"
          />
          <UButton
            icon="i-heroicons-chart-bar"
            label="统计"
            size="sm"
            variant="outline"
            block
            @click="viewStats(platform.id)"
          />
        </div>
      </UCard>
    </div>

    <!-- 平台使用统计 -->
    <UCard class="mb-6">
      <template #header>
        <h3 class="font-semibold">平台使用统计</h3>
      </template>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 资源分布 -->
        <div>
          <h4 class="text-sm font-medium mb-3">资源分布</h4>
          <div class="space-y-2">
            <div
              v-for="platform in platforms"
              :key="platform.id"
              class="flex items-center gap-2"
            >
              <div class="w-24 text-sm text-gray-600">{{ platform.name }}</div>
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-blue-500 h-2 rounded-full"
                  :style="{ width: `${platform.resourcePercentage}%` }"
                />
              </div>
              <div class="w-16 text-sm text-right">
                {{ platform.resourceCount }} ({{ platform.resourcePercentage }}%)
              </div>
            </div>
          </div>
        </div>

        <!-- 访问量分布 -->
        <div>
          <h4 class="text-sm font-medium mb-3">访问量分布</h4>
          <div class="space-y-2">
            <div
              v-for="platform in platforms"
              :key="platform.id"
              class="flex items-center gap-2"
            >
              <div class="w-24 text-sm text-gray-600">{{ platform.name }}</div>
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-green-500 h-2 rounded-full"
                  :style="{ width: `${platform.viewsPercentage}%` }"
                />
              </div>
              <div class="w-16 text-sm text-right">
                {{ platform.totalViews }} ({{ platform.viewsPercentage }}%)
              </div>
            </div>
          </div>
        </div>
      </div>
    </UCard>

    <!-- 链接检测配置 -->
    <UCard>
      <template #header>
        <h3 class="font-semibold">链接检测配置</h3>
      </template>

      <div class="space-y-4">
        <UFormGroup label="自动检测间隔">
          <USelect
            v-model="checkConfig.interval"
            :options="intervalOptions"
          />
          <template #help>
            系统将定期检测所有资源链接的有效性
          </template>
        </UFormGroup>

        <UFormGroup label="检测失败通知">
          <UToggle
            v-model="checkConfig.notifyOnFailure"
            on-icon="i-heroicons-check"
            off-icon="i-heroicons-x-mark"
          />
          <template #help>
            当检测到链接失效时，自动通知管理员
          </template>
        </UFormGroup>

        <UFormGroup label="用户报告处理">
          <UToggle
            v-model="checkConfig.autoCheckOnReport"
            on-icon="i-heroicons-check"
            off-icon="i-heroicons-x-mark"
          />
          <template #help>
            用户报告链接失效后，自动触发检测
          </template>
        </UFormGroup>

        <UButton
          label="保存配置"
          :loading="savingConfig"
          @click="saveCheckConfig"
        />
      </div>
    </UCard>

    <!-- 添加/编辑平台对话框 -->
    <UModal v-model="showAddModal">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">
            {{ editingPlatform ? '编辑平台' : '添加平台' }}
          </h3>
        </template>

        <div class="space-y-4">
          <UFormGroup label="平台代码" required>
            <UInput
              v-model="platformForm.code"
              placeholder="BAIDU"
              :disabled="!!editingPlatform"
            />
            <template #help>
              平台的唯一标识，创建后不可修改
            </template>
          </UFormGroup>

          <UFormGroup label="平台名称" required>
            <UInput
              v-model="platformForm.name"
              placeholder="百度网盘"
            />
          </UFormGroup>

          <UFormGroup label="平台图标">
            <UInput
              v-model="platformForm.icon"
              placeholder="i-simple-icons-baidu"
            />
            <template #help>
              使用 Iconify 图标名称
            </template>
          </UFormGroup>

          <UFormGroup label="官网地址">
            <UInput
              v-model="platformForm.website"
              placeholder="https://pan.baidu.com"
            />
          </UFormGroup>

          <UFormGroup label="链接格式">
            <UInput
              v-model="platformForm.urlPattern"
              placeholder="https://pan.baidu.com/s/*"
            />
            <template #help>
              用于验证链接格式，* 表示通配符
            </template>
          </UFormGroup>

          <UFormGroup label="是否需要提取码">
            <UToggle
              v-model="platformForm.requirePassword"
              on-icon="i-heroicons-check"
              off-icon="i-heroicons-x-mark"
            />
          </UFormGroup>

          <UFormGroup label="描述">
            <UTextarea
              v-model="platformForm.description"
              :rows="2"
            />
          </UFormGroup>
        </div>

        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              label="取消"
              color="gray"
              @click="closeModal"
            />
            <UButton
              label="保存"
              :loading="saving"
              @click="savePlatform"
            />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useResourcesAdmin } from '~/composables/useResourcesAdmin'
import { useToast } from '~/composables/useToast'

const { getResourcePlatforms, updateResourcePlatform } = useResourcesAdmin()
const { mutate: updatePlatform } = updateResourcePlatform()
const toast = useToast()

const showAddModal = ref(false)
const editingPlatform = ref<any>(null)
const saving = ref(false)
const savingConfig = ref(false)

// 查询平台列表
const { result: platformsResult, loading: loadingPlatforms, refetch: refetchPlatforms } = getResourcePlatforms()

const platforms = computed(() => platformsResult.value?.resourcePlatforms || [])

const platformForm = ref({
  code: '',
  name: '',
  icon: '',
  website: '',
  urlPattern: '',
  requirePassword: false,
  description: ''
})

const checkConfig = ref({
  interval: 'daily',
  notifyOnFailure: true,
  autoCheckOnReport: true
})

const intervalOptions = [
  { label: '每小时', value: 'hourly' },
  { label: '每天', value: 'daily' },
  { label: '每周', value: 'weekly' },
  { label: '手动', value: 'manual' }
]

const getValidRateColor = (rate: number) => {
  if (rate >= 95) return 'text-green-600'
  if (rate >= 85) return 'text-yellow-600'
  return 'text-red-600'
}

const togglePlatform = async (id: string) => {
  try {
    const platform = platforms.value.find((p: any) => p.id === id)
    if (!platform) return
    
    await updatePlatform({
      id,
      input: {
        isActive: platform.isActive
      }
    })
    
    toast.success(`平台已${platform.isActive ? '启用' : '禁用'}`)
    await refetchPlatforms()
  } catch (error: any) {
    console.error('切换平台状态失败:', error)
    toast.error(error.message || '操作失败')
  }
}

const editPlatform = (platform: any) => {
  editingPlatform.value = platform
  platformForm.value = { ...platform }
  showAddModal.value = true
}

const viewStats = (id: string) => {
  navigateTo(`/resources/platforms/${id}/stats`)
}

const closeModal = () => {
  showAddModal.value = false
  editingPlatform.value = null
  platformForm.value = {
    code: '',
    name: '',
    icon: '',
    website: '',
    urlPattern: '',
    requirePassword: false,
    description: ''
  }
}

const savePlatform = async () => {
  saving.value = true
  try {
    if (editingPlatform.value) {
      // 更新平台
      await updatePlatform({
        id: editingPlatform.value.id,
        input: platformForm.value
      })
      toast.success('平台更新成功')
    } else {
      // TODO: 创建新平台 API
      toast.success('平台创建成功')
    }
    
    await refetchPlatforms()
    closeModal()
  } catch (error: any) {
    console.error('保存平台失败:', error)
    toast.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const saveCheckConfig = async () => {
  savingConfig.value = true
  try {
    // TODO: 调用 API 保存检测配置
    toast.success('配置保存成功')
  } catch (error: any) {
    console.error('保存配置失败:', error)
    toast.error(error.message || '保存失败')
  } finally {
    savingConfig.value = false
  }
}
</script>
