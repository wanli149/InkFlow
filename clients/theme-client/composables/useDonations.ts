import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { 
  GET_POST_DONATIONS,
  GET_DONATION_STATS,
  CREATE_DONATION,
  GET_SPONSORS
} from '~/graphql/donations.graphql'
import { useToast } from './useToast'

export interface Donation {
  id: string
  postId: string
  userId?: string
  userName?: string
  userAvatar?: string
  amount: number
  message?: string
  isAnonymous: boolean
  createdAt: string
}

export interface DonationStats {
  totalAmount: number
  totalCount: number
  averageAmount: number
  topDonation: number
}

export interface Sponsor {
  id: string
  name: string
  logo?: string
  website?: string
  level: 'GOLD' | 'SILVER' | 'BRONZE'
  amount: number
  description?: string
  isActive: boolean
  createdAt: string
}

export const useDonations = () => {
  const { success, error: toastError } = useToast()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取文章打赏记录
  const getPostDonations = (postId: string, limit = 20, offset = 0) => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_POST_DONATIONS,
      { postId, limit, offset },
      {
        errorPolicy: 'all'
      }
    )

    return {
      donations: computed(() => result.value?.postDonations || []),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 获取打赏统计
  const getDonationStats = (postId?: string) => {
    const { result, loading: queryLoading, error: queryError } = useQuery(
      GET_DONATION_STATS,
      { postId: postId || null },
      {
        errorPolicy: 'all'
      }
    )

    return {
      stats: computed(() => result.value?.donationStats || null),
      loading: queryLoading,
      error: queryError
    }
  }

  // 获取赞助商列表
  const getSponsors = () => {
    const { result, loading: queryLoading, error: queryError } = useQuery(
      GET_SPONSORS,
      {},
      {
        errorPolicy: 'all'
      }
    )

    return {
      sponsors: computed(() => result.value?.sponsors || []),
      loading: queryLoading,
      error: queryError
    }
  }

  // 创建打赏
  const createDonation = async (
    postId: string, 
    amount: number, 
    message: string = '', 
    paymentMethod: 'WECHAT_PAY' | 'ALIPAY' = 'WECHAT_PAY',
    isAnonymous: boolean = false
  ) => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(CREATE_DONATION)
      const result = await mutate({ 
        postId, 
        amount, 
        message, 
        paymentMethod,
        isAnonymous 
      })

      if (result?.data?.createDonation) {
        const order = result.data.createDonation
        success('打赏订单创建成功，请完成支付')
        return order
      }
      return null
    } catch (err: any) {
      error.value = err.message || '创建打赏订单失败'
      toastError(error.value || '创建打赏订单失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 格式化金额显示
  const formatAmount = (amount: number): string => {
    if (amount >= 10000) {
      return `${(amount / 10000).toFixed(1)}万`
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}k`
    }
    return amount.toString()
  }

  // 获取赞助商等级标签
  const getSponsorLevelLabel = (level: string): string => {
    const labels: Record<string, string> = {
      GOLD: '金牌赞助商',
      SILVER: '银牌赞助商',
      BRONZE: '铜牌赞助商'
    }
    return labels[level] || level
  }

  // 获取赞助商等级颜色
  const getSponsorLevelColor = (level: string): string => {
    const colors: Record<string, string> = {
      GOLD: 'text-yellow-600 bg-yellow-100 border-yellow-200',
      SILVER: 'text-gray-600 bg-gray-100 border-gray-200',
      BRONZE: 'text-orange-600 bg-orange-100 border-orange-200'
    }
    return colors[level] || 'text-gray-600 bg-gray-100 border-gray-200'
  }

  // 格式化时间显示
  const formatTime = (time: string): string => {
    const date = new Date(time)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
    
    return date.toLocaleDateString('zh-CN')
  }

  // 生成用户头像占位符
  const getAvatarPlaceholder = (userName: string): string => {
    const colors = [
      '#667eea', '#764ba2', '#f093fb', '#f5576c',
      '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
      '#ffecd2', '#fcb69f', '#a8edea', '#fed6e3'
    ]
    const index = userName.charCodeAt(0) % colors.length
    return colors[index]
  }

  // 快捷打赏金额
  const quickAmounts = [5, 10, 20, 50, 100, 200]

  return {
    // 状态
    loading: computed(() => loading.value),
    error: computed(() => error.value),

    // 查询方法
    getPostDonations,
    getDonationStats,
    getSponsors,

    // 操作方法
    createDonation,

    // 工具方法
    formatAmount,
    getSponsorLevelLabel,
    getSponsorLevelColor,
    formatTime,
    getAvatarPlaceholder,

    // 常量
    quickAmounts
  }
}