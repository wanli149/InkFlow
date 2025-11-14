import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { 
  GET_RESOURCE_LINK,
  GET_RESOURCE_LINKS_BY_POST,
  CHECK_RESOURCE_ACCESS_PERMISSION,
  ACCESS_RESOURCE_WITH_POINTS,
  ACCESS_RESOURCE_WITH_AD,
  PURCHASE_RESOURCE_DIRECT,
  REPORT_INVALID_LINK,
  GET_MY_RESOURCE_ACCESS_RECORDS
} from '~/graphql/resources.graphql'
import { useToast } from './useToast'

export interface Resource {
  id: string
  title: string
  description?: string
  platform: string
  url: string
  password?: string
  fileSize?: string
  fileType?: string
  linkStatus: 'ACTIVE' | 'INVALID' | 'CHECKING'
  lastCheckedAt?: string
  isFree: boolean
  requireAd: boolean
  requireAdForRepeat: boolean
  directPrice?: number
  pointsPrice?: number
  dailyViewLimit: number
  viewCount: number
  accessCount: number
  revenue: number
  createdAt: string
  updatedAt: string
  postId: string
}

export interface ResourceAccessRecord {
  id: string
  resourceId: string
  accessType: 'FIRST_PURCHASE' | 'REPEAT_ACCESS'
  paymentMethod: 'DIRECT' | 'POINTS' | 'AD' | 'FREE'
  amount?: number
  pointsUsed?: number
  ipAddress?: string
  userAgent?: string
  linkExpiresAt?: string
  createdAt: string
  resource: Resource
}

export interface AccessPermission {
  canAccess: boolean
  hasPurchased: boolean
  requirePayment: boolean
  requireAd: boolean
  dailyLimitReached: boolean
  accessOptions: AccessOption[]
  message?: string
}

export interface AccessOption {
  method: 'DIRECT' | 'POINTS' | 'AD'
  price?: number
  points?: number
  available: boolean
  reason?: string
}

export interface AccessResult {
  success: boolean
  url?: string
  password?: string
  expiresAt?: string
  message?: string
}

export const useResources = () => {
  const { success, error: toastError } = useToast()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取单个资源详情
  const getResource = (resourceId: string) => {
    const { result, loading: queryLoading, error: queryError } = useQuery(
      GET_RESOURCE_LINK,
      { id: resourceId },
      {
        errorPolicy: 'all'
      }
    )

    return {
      resource: computed(() => result.value?.resourceLink || null),
      loading: queryLoading,
      error: queryError
    }
  }

  // 获取文章的所有资源
  const getResourcesByPost = (postId: string) => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_RESOURCE_LINKS_BY_POST,
      { postId },
      {
        errorPolicy: 'all'
      }
    )

    return {
      resources: computed(() => result.value?.resourceLinksByPost || []),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 检查资源访问权限
  const checkAccessPermission = async (resourceId: string): Promise<AccessPermission | null> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(CHECK_RESOURCE_ACCESS_PERMISSION)
      const result = await mutate({ resourceId })

      if (result?.data?.checkResourceAccessPermission) {
        return result.data.checkResourceAccessPermission
      }
      return null
    } catch (err: any) {
      error.value = err.message || '检查访问权限失败'
      toastError(error.value || '检查访问权限失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 使用积分获取资源
  const accessWithPoints = async (resourceId: string): Promise<AccessResult | null> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(ACCESS_RESOURCE_WITH_POINTS)
      const result = await mutate({ resourceId })

      if (result?.data?.accessResourceWithPoints) {
        const accessResult = result.data.accessResourceWithPoints
        if (accessResult.success) {
          success('积分扣除成功，已获取资源链接')
        } else {
          toastError(accessResult.message || '获取失败')
        }
        return accessResult
      }
      return null
    } catch (err: any) {
      error.value = err.message || '使用积分获取资源失败'
      toastError(error.value || '使用积分获取资源失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 观看广告获取资源
  const accessWithAd = async (resourceId: string, adViewId: string): Promise<AccessResult | null> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(ACCESS_RESOURCE_WITH_AD)
      const result = await mutate({ resourceId, adViewId })

      if (result?.data?.accessResourceWithAd) {
        const accessResult = result.data.accessResourceWithAd
        if (accessResult.success) {
          success('广告观看完成，已获取资源链接')
        } else {
          toastError(accessResult.message || '获取失败')
        }
        return accessResult
      }
      return null
    } catch (err: any) {
      error.value = err.message || '观看广告获取资源失败'
      toastError(error.value || '观看广告获取资源失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 直接付款购买资源
  const purchaseDirect = async (resourceId: string, paymentMethod: 'WECHAT_PAY' | 'ALIPAY') => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(PURCHASE_RESOURCE_DIRECT)
      const result = await mutate({ resourceId, paymentMethod })

      if (result?.data?.purchaseResourceDirect) {
        const order = result.data.purchaseResourceDirect
        success('订单创建成功，请完成支付')
        return order
      }
      return null
    } catch (err: any) {
      error.value = err.message || '创建订单失败'
      toastError(error.value || '创建订单失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 报告链接失效
  const reportInvalidLink = async (resourceId: string, reason: string) => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(REPORT_INVALID_LINK)
      const result = await mutate({ resourceId, reason })

      if (result?.data?.reportInvalidLink) {
        success('感谢您的反馈，我们会尽快处理')
        return true
      }
      return false
    } catch (err: any) {
      error.value = err.message || '提交反馈失败'
      toastError(error.value || '提交反馈失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 获取我的资源访问记录
  const getMyAccessRecords = (limit = 20, offset = 0) => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_MY_RESOURCE_ACCESS_RECORDS,
      { limit, offset },
      {
        errorPolicy: 'all'
      }
    )

    return {
      records: computed(() => result.value?.myResourceAccessRecords || []),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 格式化平台名称
  const getPlatformName = (platform: string) => {
    const platforms: Record<string, string> = {
      BAIDU: '百度网盘',
      ALIYUN: '阿里云盘',
      LANZOU: '蓝奏云',
      '123PAN': '123网盘',
      QUARK: '夸克网盘',
      ONEDRIVE: 'OneDrive',
      GOOGLEDRIVE: 'Google Drive'
    }
    return platforms[platform] || platform
  }

  // 格式化链接状态
  const getLinkStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      ACTIVE: '有效',
      INVALID: '失效',
      CHECKING: '检测中'
    }
    return labels[status] || status
  }

  // 格式化访问类型
  const getAccessTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      FIRST_PURCHASE: '首次购买',
      REPEAT_ACCESS: '重复访问'
    }
    return labels[type] || type
  }

  // 格式化支付方式
  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      DIRECT: '直接付款',
      POINTS: '积分兑换',
      AD: '观看广告',
      FREE: '免费获取'
    }
    return labels[method] || method
  }

  return {
    // 状态
    loading: computed(() => loading.value),
    error: computed(() => error.value),

    // 查询方法
    getResource,
    getResourcesByPost,
    getMyAccessRecords,

    // 操作方法
    checkAccessPermission,
    accessWithPoints,
    accessWithAd,
    purchaseDirect,
    reportInvalidLink,

    // 工具方法
    getPlatformName,
    getLinkStatusLabel,
    getAccessTypeLabel,
    getPaymentMethodLabel
  }
}