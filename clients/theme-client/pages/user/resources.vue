<template>
  <div class="resources-page">
    <div class="page-header">
      <h1 class="page-title">我的资源</h1>
      <div class="header-stats">
        <span class="stat-item">已获取 {{ totalResources }} 个资源</span>
      </div>
    </div>

    <MyResourcesList
      :user-id="user?.id || ''"
      @view="handleViewResource"
    />

    <!-- 资源链接显示 -->
    <ResourceLinkDisplay
      v-if="showLinkDisplay"
      :link="currentLink.url"
      :password="currentLink.password"
      :platform="currentLink.platform"
      :expires-at="currentLink.expiresAt"
      :resource-id="currentLink.resourceId"
      :remaining-views="remainingViews"
      @reaccess="handleReaccess"
      @report="handleReportInvalid"
    />

    <!-- 资源获取方式选择弹窗 -->
    <ResourceAccessModal
      :visible="showAccessModal"
      :resource="currentResource"
      @close="showAccessModal = false"
      @success="handleAccessModalSuccess"
    />

    <!-- 激励广告播放器 -->
    <RewardedAdPlayer
      v-if="showAdPlayer"
      :resource-id="currentResourceId"
      @complete="handleAdComplete"
      @close="showAdPlayer = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useResources } from '~/composables/useResources'
import MyResourcesList from '~/components/resources/MyResourcesList.vue'
import ResourceLinkDisplay from '~/components/resources/ResourceLinkDisplay.vue'
import ResourceAccessModal from '~/components/resources/ResourceAccessModal.vue'
import RewardedAdPlayer from '~/components/ads/RewardedAdPlayer.vue'

definePageMeta({
  middleware: 'auth'
})

const { user } = useAuth()
const { 
  getMyAccessRecords, 
  accessWithAd, 
  checkAccessPermission 
} = useResources()

// 获取用户的资源访问记录
const { records } = getMyAccessRecords(100, 0)

const showLinkDisplay = ref(false)
const showAccessModal = ref(false)
const showAdPlayer = ref(false)
const currentResourceId = ref('')
const remainingViews = ref(5)

const currentLink = ref({
  url: '',
  password: '',
  platform: 'BAIDU',
  expiresAt: '',
  resourceId: ''
})

// 计算总资源数
const totalResources = computed(() => {
  return records.value?.length || 0
})

// 当前选中的资源
const currentResource = computed(() => {
  if (!currentResourceId.value || !records.value) return null
  
  const record = records.value.find((r: any) => r.resource.id === currentResourceId.value)
  return record?.resource || null
})

const handleViewResource = async (resourceId: string) => {
  currentResourceId.value = resourceId
  
  // 检查访问权限
  const permission = await checkAccessPermission(resourceId)
  
  if (permission) {
    if (permission.hasPurchased && permission.requireAd) {
      // 已购买但需要观看广告
      showAdPlayer.value = true
    } else if (permission.canAccess) {
      // 可以直接访问（免费资源或已付费且不需要广告）
      // 这里应该调用获取链接的 API
      console.log('直接访问资源:', resourceId)
    } else {
      // 需要付费或其他操作
      showAccessModal.value = true
    }
  }
}

const handleReaccess = () => {
  // 重新获取需要观看广告
  showLinkDisplay.value = false
  showAdPlayer.value = true
}

const handleAdComplete = async (adViewId: string) => {
  // 广告观看完成，获取资源链接
  const result = await accessWithAd(currentResourceId.value, adViewId)
  
  if (result && result.success) {
    currentLink.value = {
      url: result.url || '',
      password: result.password || '',
      platform: 'BAIDU', // 这里应该从资源信息中获取
      expiresAt: result.expiresAt || '',
      resourceId: currentResourceId.value
    }
    showAdPlayer.value = false
    showLinkDisplay.value = true
    
    // 更新剩余查看次数
    remainingViews.value = Math.max(0, remainingViews.value - 1)
  }
}

const handleAccessModalSuccess = (result: any) => {
  showAccessModal.value = false
  
  if (result.type === 'access') {
    // 积分兑换成功，显示链接
    currentLink.value = {
      url: result.result.url || '',
      password: result.result.password || '',
      platform: 'BAIDU',
      expiresAt: result.result.expiresAt || '',
      resourceId: currentResourceId.value
    }
    showLinkDisplay.value = true
  } else if (result.type === 'ad') {
    // 选择观看广告
    showAdPlayer.value = true
  } else if (result.type === 'payment') {
    // 跳转到支付页面
    // TODO: 处理支付逻辑
    console.log('跳转到支付页面:', result.order)
  }
}

const handleReportInvalid = (resourceId: string) => {
  // 处理链接失效报告
  console.log('报告链接失效:', resourceId)
  showLinkDisplay.value = false
}
</script>

<style scoped>
.resources-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.header-stats {
  font-size: 0.875rem;
  color: #6b7280;
}
</style>
