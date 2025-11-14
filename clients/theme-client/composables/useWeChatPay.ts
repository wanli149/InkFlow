import { ref } from 'vue'
import { useMutation, useQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'
import { useToast } from './useToast'

export interface WeChatPaymentResult {
  orderId: string
  paymentUrl: string
  qrCode: string
  expiresAt: string
}

export interface WeChatPaymentStatus {
  orderId: string
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED'
  paidAt?: string
}

export function useWeChatPay() {
  const { success, error: toastError, warning } = useToast()
  const paymentUrl = ref<string>('')
  const qrCode = ref<string>('')
  const orderId = ref<string>('')
  const polling = ref(false)
  const pollingInterval = ref<NodeJS.Timeout | null>(null)

  // 创建微信支付订单
  const CREATE_WECHAT_PAYMENT = gql`
    mutation CreateWeChatPayment($input: CreatePaymentInput!) {
      createWeChatPayment(input: $input) {
        orderId
        paymentUrl
        qrCode
        expiresAt
      }
    }
  `

  const { mutate: createPayment, loading: creating } = useMutation(CREATE_WECHAT_PAYMENT)

  // 查询支付状态
  const GET_PAYMENT_STATUS = gql`
    query GetPaymentStatus($orderId: ID!) {
      paymentStatus(orderId: $orderId) {
        orderId
        status
        paidAt
      }
    }
  `

  /**
   * 创建微信支付订单
   */
  async function initPayment(input: {
    orderType: 'RESOURCE_ACCESS' | 'POINTS_PURCHASE' | 'DONATION'
    amount: number
    resourceId?: string
    pointsPackageId?: string
    postId?: string
    description?: string
  }): Promise<WeChatPaymentResult | null> {
    try {
      const result = await createPayment({
        input: {
          ...input,
          paymentMethod: 'WECHAT_PAY'
        }
      })

      const data = result?.data?.createWeChatPayment
      if (data) {
        paymentUrl.value = data.paymentUrl
        qrCode.value = data.qrCode
        orderId.value = data.orderId
        return data
      }

      return null
    } catch (err) {
      console.error('创建微信支付订单失败:', err)
      toastError('创建支付订单失败，请稍后重试')
      return null
    }
  }

  /**
   * 检查支付状态
   */
  async function checkStatus(orderIdToCheck: string): Promise<WeChatPaymentStatus | null> {
    try {
      const { onResult } = useQuery(GET_PAYMENT_STATUS, {
        orderId: orderIdToCheck
      })

      return new Promise((resolve) => {
        onResult((result) => {
          resolve(result.data?.paymentStatus || null)
        })
      })
    } catch (err) {
      console.error('查询支付状态失败:', err)
      return null
    }
  }

  /**
   * 开始轮询支付状态
   */
  function startPolling(orderIdToCheck: string, onSuccess: (status: WeChatPaymentStatus) => void, interval = 2000) {
    if (polling.value) {
      stopPolling()
    }

    polling.value = true
    pollingInterval.value = setInterval(async () => {
      const status = await checkStatus(orderIdToCheck)
      
      if (status) {
        if (status.status === 'PAID') {
          stopPolling()
          success('支付成功！')
          onSuccess(status)
        } else if (status.status === 'CANCELLED' || status.status === 'EXPIRED') {
          stopPolling()
          warning(status.status === 'CANCELLED' ? '支付已取消' : '支付已过期')
        }
      }
    }, interval)
  }

  /**
   * 停止轮询
   */
  function stopPolling() {
    if (pollingInterval.value) {
      clearInterval(pollingInterval.value)
      pollingInterval.value = null
    }
    polling.value = false
  }

  /**
   * 取消支付
   */
  const CANCEL_PAYMENT = gql`
    mutation CancelPayment($orderId: ID!) {
      cancelPayment(orderId: $orderId)
    }
  `

  const { mutate: cancelPaymentMutation } = useMutation(CANCEL_PAYMENT)

  async function cancelPayment(orderIdToCancel: string): Promise<boolean> {
    try {
      await cancelPaymentMutation({
        orderId: orderIdToCancel
      })
      
      stopPolling()
      warning('支付已取消')
      return true
    } catch (err) {
      console.error('取消支付失败:', err)
      return false
    }
  }

  /**
   * 清理资源
   */
  function cleanup() {
    stopPolling()
    paymentUrl.value = ''
    qrCode.value = ''
    orderId.value = ''
  }

  return {
    // 状态
    paymentUrl,
    qrCode,
    orderId,
    creating,
    polling,

    // 方法
    initPayment,
    checkStatus,
    startPolling,
    stopPolling,
    cancelPayment,
    cleanup
  }
}
