import { ref } from 'vue'
import { useMutation, useQuery } from '@vue/apollo-composable'
import gql from 'graphql-tag'
import { useToast } from './useToast'

export interface AliPaymentResult {
  orderId: string
  paymentUrl: string
  qrCode: string
  expiresAt: string
}

export interface AliPaymentStatus {
  orderId: string
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED'
  paidAt?: string
}

export function useAliPay() {
  const { showToast } = useToast()
  const paymentUrl = ref<string>('')
  const qrCode = ref<string>('')
  const orderId = ref<string>('')
  const polling = ref(false)
  const pollingInterval = ref<NodeJS.Timeout | null>(null)

  // 创建支付宝支付订单
  const CREATE_ALIPAY_PAYMENT = gql`
    mutation CreateAliPayment($input: CreatePaymentInput!) {
      createAliPayment(input: $input) {
        orderId
        paymentUrl
        qrCode
        expiresAt
      }
    }
  `

  const { mutate: createPayment, loading: creating } = useMutation(CREATE_ALIPAY_PAYMENT)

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
   * 创建支付宝支付订单
   */
  async function initPayment(input: {
    orderType: 'RESOURCE_ACCESS' | 'POINTS_PURCHASE' | 'DONATION'
    amount: number
    resourceId?: string
    pointsPackageId?: string
    postId?: string
    description?: string
  }): Promise<AliPaymentResult | null> {
    try {
      const result = await createPayment({
        input: {
          ...input,
          paymentMethod: 'ALIPAY'
        }
      })

      const data = result?.data?.createAliPayment
      if (data) {
        paymentUrl.value = data.paymentUrl
        qrCode.value = data.qrCode
        orderId.value = data.orderId
        return data
      }

      return null
    } catch (error) {
      console.error('创建支付宝支付订单失败:', error)
      showToast('创建支付订单失败，请稍后重试', 'error', 3000)
      return null
    }
  }

  /**
   * 检查支付状态
   */
  async function checkStatus(orderIdToCheck: string): Promise<AliPaymentStatus | null> {
    try {
      const { result, onResult } = useQuery(GET_PAYMENT_STATUS, {
        orderId: orderIdToCheck
      })

      return new Promise((resolve) => {
        onResult((queryResult) => {
          resolve(queryResult.data?.paymentStatus || null)
        })
      })
    } catch (error) {
      console.error('查询支付状态失败:', error)
      return null
    }
  }

  /**
   * 开始轮询支付状态
   */
  function startPolling(orderIdToCheck: string, onSuccess: (status: AliPaymentStatus) => void, interval = 2000) {
    if (polling.value) {
      stopPolling()
    }

    polling.value = true
    pollingInterval.value = setInterval(async () => {
      const status = await checkStatus(orderIdToCheck)
      
      if (status) {
        if (status.status === 'PAID') {
          stopPolling()
          showToast('支付成功！', 'success', 3000)
          onSuccess(status)
        } else if (status.status === 'CANCELLED' || status.status === 'EXPIRED') {
          stopPolling()
          showToast(status.status === 'CANCELLED' ? '支付已取消' : '支付已过期', 'warning', 3000)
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
      showToast('支付已取消', 'info', 2000)
      return true
    } catch (error) {
      console.error('取消支付失败:', error)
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
