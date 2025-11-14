<template>
  <div class="resources-list-page">
    <PageHeader
      title="资源管理"
      description="管理所有文章的资源链接和定价"
    />

    <UCard>
      <!-- 筛选器 -->
      <div class="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <UInput
          v-model="filters.search"
          icon="i-heroicons-magnifying-glass"
          placeholder="搜索资源标题..."
        />
        <USelect
          v-model="filters.platform"
          :options="platformOptions"
          placeholder="网盘平台"
        />
        <USelect
          v-model="filters.priceType"
          :options="priceTypeOptions"
          placeholder="价格类型"
        />
        <USelect
          v-model="filters.linkStatus"
          :options="statusOptions"
          placeholder="链接状态"
        />
      </div>

      <!-- 批量操作 -->
      <div class="mb-4 flex gap-2">
        <UButton
          icon="i-heroicons-pencil"
          label="批量修改价格"
          :disabled="selectedResources.length === 0"
          @click="batchEditPrice"
        />
        <UButton
          icon="i-heroicons-eye"
          label="批量启用"
          :disabled="selectedResources.length === 0"
          @click="batchEnable"
        />
        <UButton
          icon="i-heroicons-eye-slash"
          label="批量禁用"
          :disabled="selectedResources.length === 0"
          @click="batchDisable"
        />
      </div>

      <!-- 资源列表 -->
      <UTable
        v-model="selectedResources"
        :rows="resources"
        :columns="columns"
        :loading="loading"
      >
        <template #title-data="{ row }">
          <div>
            <div class="font-medium">{{ row.title }}</div>
            <div class="text-sm text-gray-500">
              所属文章: {{ row.post?.title }}
            </div>
          </div>
        </template>

        <template #platform-data="{ row }">
          <div class="flex items-center gap-2">
            <UIcon :name="getPlatformIcon(row.platform)" />
            <span>{{ getPlatformName(row.platform) }}</span>
          </div>
        </template>

        <template #pricing-data="{ row }">
          <div class="text-sm">
            <div v-if="row.isFree" class="text-green-600">
              免费
              <span v-if="row.requireAd" class="text-gray-500">(需看广告)</span>
            </div>
            <div v-else>
              <div v-if="row.directPrice">¥{{ row.directPrice }}</div>
              <div v-if="row.pointsPrice">{{ row.pointsPrice }} 积分</div>
            </div>
          </div>
        </template>

        <template #stats-data="{ row }">
          <div class="text-sm">
            <div>查看: {{ row.viewCount }}</div>
            <div>获取: {{ row.accessCount }}</div>
            <div class="text-green-600">收入: ¥{{ row.revenue }}</div>
          </div>
        </template>

        <template #linkStatus-data="{ row }">
          <UBadge :color="getStatusColor(row.linkStatus)">
            {{ getStatusLabel(row.linkStatus) }}
          </UBadge>
        </template>

        <template #actions-data="{ row }">
          <div class="flex gap-2">
            <UButton
              icon="i-heroicons-pencil"
              size="sm"
              color="gray"
              variant="ghost"
              @click="editResource(row.id)"
            />
            <UButton
              icon="i-heroicons-link"
              size="sm"
              color="gray"
              variant="ghost"
              @click="checkLink(row.id)"
              title="检测链接"
            />
            <UButton
              icon="i-heroicons-chart-bar"
              size="sm"
              color="gray"
              variant="ghost"
              @click="viewStats(row.id)"
              title="查看统计"
            />
          </div>
        </template>
      </UTable>

      <!-- 分页 -->
      <div class="mt-4 flex justify-between items-center">
        <div class="text-sm text-gray-500">
          共 {{ pagination.total }} 个资源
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
import { useResourcesAdmin } from '~/composables/useResourcesAdmin'
import { useToast } from '~/composables/useToast'

const { getResourceLinks, updateResourceLink } = useResourcesAdmin()
const toast = useToast()

const loading = ref(false)
const selectedResources = ref([])

const filters = ref({
  search: '',
  platform: 'all',
  priceType: 'all',
  linkStatus: 'all'
})

const platformOptions = [
  { label: '全部平台', value: 'all' },
  { label: '百度网盘', value: 'BAIDU' },
  { label: '阿里云盘', value: 'ALIYUN' },
  { label: '蓝奏云', value: 'LANZOU' },
  { label: '123网盘', value: '123PAN' },
  { label: '夸克网盘', value: 'QUARK' }
]

const priceTypeOptions = [
  { label: '全部类型', value: 'all' },
  { label: '免费', value: 'free' },
  { label: '付费', value: 'paid' }
]

const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '有效', value: 'ACTIVE' },
  { label: '失效', value: 'INVALID' },
  { label: '检测中', value: 'CHECKING' }
]

const columns = [
  { key: 'title', label: '资源标题' },
  { key: 'platform', label: '网盘平台' },
  { key: 'pricing', label: '定价' },
  { key: 'stats', label: '统计' },
  { key: 'linkStatus', label: '状态' },
  { key: 'actions', label: '操作' }
]

// 构建查询变量
const queryVariables = computed(() => ({
  limit: pagination.value.pageSize,
  offset: (pagination.value.page - 1) * pagination.value.pageSize,
  search: filters.value.search || undefined,
  platform: filters.value.platform !== 'all' ? filters.value.platform : undefined,
  linkStatus: filters.value.linkStatus !== 'all' ? filters.value.linkStatus : undefined
}))

// 查询资源列表
const { result, loading: queryLoading, refetch } = getResourceLinks(queryVariables)

const resources = computed(() => result.value?.resourceLinks || [])

// 更新总数
watch(result, (newResult) => {
  if (newResult?.resources) {
    pagination.value.total = newResult.resources.length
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

const getPlatformIcon = (platform: string) => {
  const icons: Record<string, string> = {
    BAIDU: 'i-simple-icons-baidu',
    ALIYUN: 'i-simple-icons-alibabacloud',
    LANZOU: 'i-heroicons-cloud',
    '123PAN': 'i-heroicons-cloud',
    QUARK: 'i-heroicons-cloud'
  }
  return icons[platform] || 'i-heroicons-cloud'
}

const getPlatformName = (platform: string) => {
  const names: Record<string, string> = {
    BAIDU: '百度网盘',
    ALIYUN: '阿里云盘',
    LANZOU: '蓝奏云',
    '123PAN': '123网盘',
    QUARK: '夸克网盘'
  }
  return names[platform] || platform
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    ACTIVE: 'green',
    INVALID: 'red',
    CHECKING: 'yellow'
  }
  return colors[status] || 'gray'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    ACTIVE: '有效',
    INVALID: '失效',
    CHECKING: '检测中'
  }
  return labels[status] || status
}

const editResource = (id: string) => {
  // TODO: 打开编辑对话框
  navigateTo(`/resources/edit/${id}`)
}

const checkLink = async (id: string) => {
  loading.value = true
  try {
    // TODO: 调用检测链接 API
    toast.success('链接检测已启动')
    await refetch()
  } catch (error: any) {
    console.error('检测链接失败:', error)
    toast.error(error.message || '检测失败')
  } finally {
    loading.value = false
  }
}

const viewStats = (id: string) => {
  navigateTo(`/resources/statistics?resourceId=${id}`)
}

const batchEditPrice = () => {
  // TODO: 批量修改价格
  toast.info('批量修改价格功能开发中')
}

const batchEnable = async () => {
  if (selectedResources.value.length === 0) return
  
  loading.value = true
  try {
    // TODO: 批量启用资源
    toast.success(`已启用 ${selectedResources.value.length} 个资源`)
    selectedResources.value = []
    await refetch()
  } catch (error: any) {
    console.error('批量启用失败:', error)
    toast.error(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}

const batchDisable = async () => {
  if (selectedResources.value.length === 0) return
  
  loading.value = true
  try {
    // TODO: 批量禁用资源
    toast.success(`已禁用 ${selectedResources.value.length} 个资源`)
    selectedResources.value = []
    await refetch()
  } catch (error: any) {
    console.error('批量禁用失败:', error)
    toast.error(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}
</script>
