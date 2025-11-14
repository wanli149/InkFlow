<template>
  <div class="points-packages-page">
    <PageHeader
      title="积分套餐管理"
      description="管理积分套餐，设置价格和赠送积分"
    >
      <template #actions>
        <NuxtLink to="/points/packages/create">
          <UButton icon="i-heroicons-plus" label="创建套餐" />
        </NuxtLink>
      </template>
    </PageHeader>

    <UCard>
      <!-- 筛选和搜索 -->
      <div class="mb-4 flex gap-4">
        <UInput
          v-model="searchQuery"
          icon="i-heroicons-magnifying-glass"
          placeholder="搜索套餐名称..."
          class="flex-1"
        />
        <USelect
          v-model="statusFilter"
          :options="statusOptions"
          placeholder="状态筛选"
        />
      </div>

      <!-- 套餐列表 -->
      <UTable
        :rows="filteredPackages"
        :columns="columns"
        :loading="loading"
      >
        <template #name-data="{ row }">
          <div class="font-medium">{{ row.name }}</div>
          <div class="text-sm text-gray-500">{{ row.description }}</div>
        </template>

        <template #points-data="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-semibold">{{ row.points }}</span>
            <span class="text-gray-500">积分</span>
            <span v-if="row.bonus > 0" class="text-green-600">
              +{{ row.bonus }} 赠送
            </span>
          </div>
        </template>

        <template #price-data="{ row }">
          <span class="font-semibold">¥{{ row.price }}</span>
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
              @click="editPackage(row.id)"
            />
            <UButton
              icon="i-heroicons-arrow-up"
              size="sm"
              color="gray"
              variant="ghost"
              :disabled="row.sortOrder === 0"
              @click="moveUp(row.id)"
            />
            <UButton
              icon="i-heroicons-arrow-down"
              size="sm"
              color="gray"
              variant="ghost"
              @click="moveDown(row.id)"
            />
            <UButton
              :icon="row.isActive ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
              size="sm"
              color="gray"
              variant="ghost"
              @click="toggleStatus(row.id)"
            />
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import GetPointsPackagesQuery from '~/graphql/points.graphql'

// 查询积分套餐列表
const { result, loading, error, refetch } = useQuery(GetPointsPackagesQuery, {}, {
  fetchPolicy: 'cache-and-network',
  errorPolicy: 'all'
})

// 从查询结果中获取套餐列表
const packagesData = computed(() => result.value?.pointsPackages || [])

// 更新套餐 Mutation
const { mutate: updatePackageMutation, loading: updating } = useMutation(
  gql`
    mutation UpdatePointsPackage($id: ID!, $input: UpdatePointsPackageInput!) {
      updatePointsPackage(id: $id, input: $input) {
        id
        name
        points
        price
        bonus
        isActive
        sortOrder
      }
    }
  `
)

// 搜索和筛选
const searchQuery = ref('')
const statusFilter = ref('all')

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const columns = [
  { key: 'name', label: '套餐名称' },
  { key: 'points', label: '积分数量' },
  { key: 'price', label: '价格' },
  { key: 'isActive', label: '状态' },
  { key: 'actions', label: '操作' }
]

// 筛选逻辑
const filteredPackages = computed(() => {
  let filtered = packagesData.value

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter((pkg: any) =>
      pkg.name.toLowerCase().includes(query) ||
      pkg.description?.toLowerCase().includes(query)
    )
  }

  // 状态过滤
  if (statusFilter.value === 'active') {
    filtered = filtered.filter((pkg: any) => pkg.isActive)
  } else if (statusFilter.value === 'inactive') {
    filtered = filtered.filter((pkg: any) => !pkg.isActive)
  }

  // 按 sortOrder 排序
  return filtered.sort((a: any, b: any) => a.sortOrder - b.sortOrder)
})

// 监听错误
watch(error, (newError) => {
  if (newError) {
    console.error('加载积分套餐失败:', newError)
    // TODO: 显示错误提示
  }
})

// 编辑套餐
const editPackage = (id: string) => {
  navigateTo(`/points/packages/${id}/edit`)
}

// 向上移动
const moveUp = async (id: string) => {
  const currentIndex = filteredPackages.value.findIndex((pkg: any) => pkg.id === id)
  if (currentIndex <= 0) return

  const currentPkg = filteredPackages.value[currentIndex]
  const prevPkg = filteredPackages.value[currentIndex - 1]

  try {
    // 交换 sortOrder
    await updatePackageMutation({
      id: currentPkg.id,
      input: { sortOrder: prevPkg.sortOrder }
    })
    await updatePackageMutation({
      id: prevPkg.id,
      input: { sortOrder: currentPkg.sortOrder }
    })
    await refetch()
  } catch (err) {
    console.error('移动失败:', err)
  }
}

// 向下移动
const moveDown = async (id: string) => {
  const currentIndex = filteredPackages.value.findIndex((pkg: any) => pkg.id === id)
  if (currentIndex >= filteredPackages.value.length - 1) return

  const currentPkg = filteredPackages.value[currentIndex]
  const nextPkg = filteredPackages.value[currentIndex + 1]

  try {
    // 交换 sortOrder
    await updatePackageMutation({
      id: currentPkg.id,
      input: { sortOrder: nextPkg.sortOrder }
    })
    await updatePackageMutation({
      id: nextPkg.id,
      input: { sortOrder: currentPkg.sortOrder }
    })
    await refetch()
  } catch (err) {
    console.error('移动失败:', err)
  }
}

// 切换启用/禁用状态
const toggleStatus = async (id: string) => {
  const pkg = filteredPackages.value.find((p: any) => p.id === id)
  if (!pkg) return

  try {
    await updatePackageMutation({
      id,
      input: { isActive: !pkg.isActive }
    })
    await refetch()
  } catch (err) {
    console.error('切换状态失败:', err)
  }
}
</script>
