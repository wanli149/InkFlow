import { computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'
import { useAuth } from './useAuth'

// GraphQL 查询
const GET_USER_POINTS = gql`
  query GetUserPoints($userId: ID!) {
    user(id: $userId) {
      id
      points
      totalPoints
    }
  }
`

const GET_POINTS_HISTORY = gql`
  query GetPointsHistory($userId: ID!, $limit: Int, $offset: Int) {
    pointsTransactions(userId: $userId, limit: $limit, offset: $offset) {
      id
      type
      amount
      balance
      reason
      createdAt
    }
  }
`

const GET_POINTS_STATS = gql`
  query GetPointsStats($userId: ID!) {
    pointsStats(userId: $userId) {
      totalEarned
      totalSpent
      currentBalance
      transactionCount
    }
  }
`

const USE_POINTS_FOR_RESOURCE = gql`
  mutation UsePointsForResource($resourceId: ID!) {
    usePointsForResource(resourceId: $resourceId) {
      success
      message
      remainingPoints
      accessRecord {
        id
        resourceId
        accessType
        createdAt
      }
    }
  }
`

/**
 * 积分系统 Composable
 */
export function usePoints() {
  const { user, isAuthenticated } = useAuth()
  
  // 查询用户积分
  const { result: pointsResult, loading: pointsLoading, error: pointsError, refetch: refetchPoints } = useQuery(
    GET_USER_POINTS,
    () => ({
      userId: user.value?.id
    }),
    () => ({
      enabled: !!user.value?.id && isAuthenticated.value,
      fetchPolicy: 'cache-and-network'
    })
  )
  
  // 计算属性
  const points = computed(() => pointsResult.value?.user?.points ?? 0)
  const totalPoints = computed(() => pointsResult.value?.user?.totalPoints ?? 0)
  
  // 查询积分历史
  function getPointsHistory(limit = 20, offset = 0) {
    return useQuery(
      GET_POINTS_HISTORY,
      () => ({
        userId: user.value?.id,
        limit,
        offset
      }),
      () => ({
        enabled: !!user.value?.id && isAuthenticated.value
      })
    )
  }
  
  // 查询积分统计
  function getPointsStats() {
    return useQuery(
      GET_POINTS_STATS,
      () => ({
        userId: user.value?.id
      }),
      () => ({
        enabled: !!user.value?.id && isAuthenticated.value
      })
    )
  }
  
  // 使用积分购买资源
  const { mutate: usePointsForResource, loading: usingPoints } = useMutation(USE_POINTS_FOR_RESOURCE)
  
  async function purchaseResourceWithPoints(resourceId: string) {
    try {
      const result = await usePointsForResource({
        resourceId
      })
      
      if (result?.data?.usePointsForResource?.success) {
        // 刷新积分数据
        await refetchPoints()
        return {
          success: true,
          message: result.data.usePointsForResource.message,
          remainingPoints: result.data.usePointsForResource.remainingPoints
        }
      } else {
        return {
          success: false,
          message: result?.data?.usePointsForResource?.message || '购买失败'
        }
      }
    } catch (error: any) {
      console.error('使用积分购买资源失败:', error)
      return {
        success: false,
        message: error.message || '购买失败，请稍后重试'
      }
    }
  }
  
  return {
    // 数据
    points,
    userPoints: points, // 别名，用于兼容
    totalPoints,
    pointsLoading,
    pointsError,
    
    // 方法
    refetchPoints,
    getPointsHistory,
    getPointsStats,
    purchaseResourceWithPoints,
    usingPoints
  }
}