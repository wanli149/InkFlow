import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'
import { useToast } from './useToast'

const GET_AD_REWARD_CONFIG = gql`
  query GetAdRewardConfig($adSlotId: ID!) {
    adRewardConfig(adSlotId: $adSlotId) {
      id
      requiredDuration
      dailyLimit
      cooldownSeconds
      isActive
      remainingToday
    }
  }
`

const START_AD_VIEW = gql`
  mutation StartAdView($adSlotId: ID!, $resourceId: ID) {
    startAdView(adSlotId: $adSlotId, resourceId: $resourceId) {
      success
      adViewId
      message
    }
  }
`

const COMPLETE_AD_VIEW = gql`
  mutation CompleteAdView($adViewId: ID!, $duration: Int!) {
    completeAdView(adViewId: $adViewId, duration: $duration) {
      success
      adViewId
      rewardGranted
      rewardAmount
      message
    }
  }
`

const GET_MY_AD_VIEWS_TODAY = gql`
  query GetMyAdViewsToday {
    myAdViewsToday
  }
`

export interface AdRewardConfig {
  id: string
  rewardType: string
  rewardAmount: number
  requiredDuration: number
  dailyLimit: number
  remainingToday: number
  cooldownSeconds: number
  isActive: boolean
}

export interface AdViewResult {
  success: boolean
  adViewId?: string
  rewardGranted: boolean
  rewardAmount: number
  message?: string
}

export const useAds = () => {
  const { showToast } = useToast()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取广告奖励配置
  const getAdRewardConfig = (adSlotId: string) => {
    const { result, loading: queryLoading, error: queryError } = useQuery(
      GET_AD_REWARD_CONFIG,
      { adSlotId },
      {
        errorPolicy: 'all'
      }
    )

    return {
      config: computed(() => result.value?.adRewardConfig || null),
      loading: queryLoading,
      error: queryError
    }
  }

  // 获取今日广告观看次数
  const getMyAdViewsToday = () => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_MY_AD_VIEWS_TODAY,
      {},
      {
        errorPolicy: 'all'
      }
    )

    return {
      viewsToday: computed(() => result.value?.myAdViewsToday || 0),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 开始观看广告
  const startAdView = async (adSlotId: string, resourceId?: string): Promise<AdViewResult | null> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(START_AD_VIEW)
      const result = await mutate({ 
        adSlotId, 
        resourceId: resourceId || null 
      })

      if (result?.data?.startAdView) {
        const adResult = result.data.startAdView
        if (adResult.success) {
          showToast('广告开始播放', 'info')
        } else {
          showToast(adResult.message || '广告播放失败', 'error')
        }
        return adResult
      }
      return null
    } catch (err: any) {
      const errorMsg = err.message || '开始广告播放失败'
      error.value = errorMsg
      showToast(errorMsg, 'error')
      return null
    } finally {
      loading.value = false
    }
  }

  // 完成观看广告
  const completeAdView = async (adViewId: string, duration: number): Promise<AdViewResult | null> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(COMPLETE_AD_VIEW)
      const result = await mutate({ adViewId, duration })

      if (result?.data?.completeAdView) {
        const adResult = result.data.completeAdView
        if (adResult.success && adResult.rewardGranted) {
          showToast(`广告观看完成！获得奖励`, 'success')
        } else if (adResult.success) {
          showToast('广告观看完成', 'success')
        } else {
          showToast(adResult.message || '广告观看失败', 'error')
        }
        return adResult
      }
      return null
    } catch (err: any) {
      const errorMsg = err.message || '完成广告观看失败'
      error.value = errorMsg
      showToast(errorMsg, 'error')
      return null
    } finally {
      loading.value = false
    }
  }

  // 检查是否可以观看广告
  const canWatchAd = (config: AdRewardConfig | null): boolean => {
    if (!config || !config.isActive) return false
    return config.remainingToday > 0
  }

  // 计算剩余冷却时间
  const getCooldownRemaining = (lastViewTime: Date, cooldownSeconds: number): number => {
    const now = new Date()
    const elapsed = Math.floor((now.getTime() - lastViewTime.getTime()) / 1000)
    return Math.max(0, cooldownSeconds - elapsed)
  }

  // 格式化时间（秒转为 mm:ss）
  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  // 计算进度百分比
  const calculateProgress = (current: number, total: number): number => {
    if (total <= 0) return 0
    return Math.min(100, Math.max(0, (current / total) * 100))
  }

  // 获取奖励类型标签
  const getRewardTypeLabel = (rewardType: string): string => {
    const labels: Record<string, string> = {
      'DOWNLOAD_CHANCE': '免费获取资源',
      'POINTS': '积分奖励',
      'DISCOUNT': '折扣券'
    }
    return labels[rewardType] || rewardType
  }

  return {
    // 状态
    loading: computed(() => loading.value),
    error: computed(() => error.value),

    // 查询方法
    getAdRewardConfig,
    getMyAdViewsToday,

    // 操作方法
    startAdView,
    completeAdView,

    // 工具方法
    canWatchAd,
    getCooldownRemaining,
    formatDuration,
    calculateProgress,
    getRewardTypeLabel
  }
}