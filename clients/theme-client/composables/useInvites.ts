import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { 
  GET_MY_INVITE_INFO,
  GET_INVITE_RECORDS,
  USE_INVITE_CODE,
  GET_INVITE_REWARD_CONFIG
} from '~/graphql/invites.graphql'
import { useToast } from './useToast'

export interface InviteInfo {
  inviteCode: string
  inviteUrl: string
  totalInvites: number
  registeredInvites: number
  paidInvites: number
  totalRewards: number
  pendingRewards: number
}

export interface InviteRecord {
  id: string
  inviterId: string
  inviteeId: string
  inviteeEmail?: string
  inviteeName?: string
  status: 'PENDING' | 'REGISTERED' | 'PAID'
  rewardPoints: number
  createdAt: string
  registeredAt?: string
  firstPaidAt?: string
}

export interface InviteRewardConfig {
  id: string
  name: string
  registerReward: number
  firstPayReward: number
  inviteeRegisterReward: number
  inviteeFirstPayReward: number
  isActive: boolean
}

export const useInvites = () => {
  const { success, error: toastError, warning } = useToast()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取我的邀请信息
  const getMyInviteInfo = () => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_MY_INVITE_INFO,
      {},
      {
        errorPolicy: 'all'
      }
    )

    return {
      inviteInfo: computed(() => result.value?.myInviteInfo || null),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 获取邀请记录
  const getInviteRecords = (limit = 20, offset = 0) => {
    const { result, loading: queryLoading, error: queryError, refetch } = useQuery(
      GET_INVITE_RECORDS,
      { limit, offset },
      {
        errorPolicy: 'all'
      }
    )

    return {
      records: computed(() => result.value?.myInviteRecords || []),
      loading: queryLoading,
      error: queryError,
      refetch
    }
  }

  // 使用邀请码
  const useInviteCode = async (code: string): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null

      const { mutate } = useMutation(USE_INVITE_CODE)
      const result = await mutate({ code })

      if (result?.data?.useInviteCode) {
        success('邀请码使用成功！已获得奖励积分')
        return true
      } else {
        warning('邀请码无效或已使用')
        return false
      }
    } catch (err: any) {
      error.value = err.message || '使用邀请码失败'
      toastError(error.value || '使用邀请码失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 获取邀请奖励配置
  const getInviteRewardConfig = () => {
    const { result, loading: queryLoading, error: queryError } = useQuery(
      GET_INVITE_REWARD_CONFIG,
      {},
      {
        errorPolicy: 'all'
      }
    )

    return {
      config: computed(() => result.value?.inviteRewardConfig || null),
      loading: queryLoading,
      error: queryError
    }
  }

  // 生成邀请链接
  const generateInviteUrl = (inviteCode: string): string => {
    const baseUrl = window.location.origin
    return `${baseUrl}/register?invite=${inviteCode}`
  }

  // 复制邀请码
  const copyInviteCode = async (code: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(code)
      success('邀请码已复制到剪贴板')
      return true
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = code
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      success('邀请码已复制到剪贴板')
      return true
    }
  }

  // 复制邀请链接
  const copyInviteUrl = async (url: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(url)
      success('邀请链接已复制到剪贴板')
      return true
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = url
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      success('邀请链接已复制到剪贴板')
      return true
    }
  }

  // 格式化邀请状态
  const getInviteStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: '待注册',
      REGISTERED: '已注册',
      PAID: '已付费'
    }
    return labels[status] || status
  }

  // 格式化邀请状态颜色
  const getInviteStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'text-yellow-600 bg-yellow-100',
      REGISTERED: 'text-blue-600 bg-blue-100',
      PAID: 'text-green-600 bg-green-100'
    }
    return colors[status] || 'text-gray-600 bg-gray-100'
  }

  // 计算邀请转化率
  const calculateConversionRate = (registered: number, total: number): number => {
    if (total === 0) return 0
    return Math.round((registered / total) * 100)
  }

  // 计算付费转化率
  const calculatePaymentRate = (paid: number, registered: number): number => {
    if (registered === 0) return 0
    return Math.round((paid / registered) * 100)
  }

  return {
    // 状态
    loading: computed(() => loading.value),
    error: computed(() => error.value),

    // 查询方法
    getMyInviteInfo,
    getInviteRecords,
    getInviteRewardConfig,

    // 操作方法
    useInviteCode,
    copyInviteCode,
    copyInviteUrl,

    // 工具方法
    generateInviteUrl,
    getInviteStatusLabel,
    getInviteStatusColor,
    calculateConversionRate,
    calculatePaymentRate
  }
}