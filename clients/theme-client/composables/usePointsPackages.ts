import { computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

// GraphQL 查询
const GET_POINTS_PACKAGES = gql`
  query GetPointsPackages {
    pointsPackages {
      id
      name
      points
      price
      bonus
      isActive
      description
      sortOrder
    }
  }
`

const PURCHASE_POINTS = gql`
  mutation PurchasePoints($packageId: ID!, $paymentMethod: PaymentMethod!) {
    purchasePoints(packageId: $packageId, paymentMethod: $paymentMethod) {
      id
      orderType
      amount
      status
      paymentUrl
      expiresAt
    }
  }
`

/**
 * 积分套餐 Composable
 */
export function usePointsPackages() {
  // 查询积分套餐列表
  const { result, loading, error, refetch } = useQuery(GET_POINTS_PACKAGES, null, {
    fetchPolicy: 'cache-and-network'
  })
  
  // 购买积分 Mutation
  const { mutate: purchasePoints, loading: purchasing } = useMutation(PURCHASE_POINTS)
  
  // 计算属性
  const packages = computed(() => {
    const pkgs = result.value?.pointsPackages || []
    // 按 sortOrder 排序
    return pkgs
      .filter((pkg: any) => pkg.isActive)
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
  })
  
  // 购买积分套餐
  async function buyPointsPackage(packageId: string, paymentMethod: 'WECHAT_PAY' | 'ALIPAY') {
    try {
      const result = await purchasePoints({
        packageId,
        paymentMethod
      })
      
      const order = result?.data?.purchasePoints
      if (order) {
        return {
          success: true,
          order: {
            id: order.id,
            amount: order.amount,
            paymentUrl: order.paymentUrl,
            expiresAt: order.expiresAt
          }
        }
      } else {
        return {
          success: false,
          message: '创建订单失败'
        }
      }
    } catch (error: any) {
      console.error('购买积分失败:', error)
      return {
        success: false,
        message: error.message || '购买失败，请稍后重试'
      }
    }
  }
  
  return {
    packages,
    loading,
    error,
    purchasing,
    refetch,
    buyPointsPackage
  }
}