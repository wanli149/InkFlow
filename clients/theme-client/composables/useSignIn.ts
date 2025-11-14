import { computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'
import { useAuth } from './useAuth'

// GraphQL 查询和变更
const SIGN_IN = gql`
  mutation SignIn {
    signIn {
      success
      pointsEarned
      consecutiveDays
      totalPoints
      message
    }
  }
`

const GET_SIGN_IN_STATUS = gql`
  query GetSignInStatus($userId: ID!) {
    user(id: $userId) {
      id
      lastSignInAt
      consecutiveSignIns
      canSignInToday
    }
  }
`

const GET_SIGN_IN_HISTORY = gql`
  query GetSignInHistory($userId: ID!, $limit: Int, $offset: Int) {
    signInHistory(userId: $userId, limit: $limit, offset: $offset) {
      id
      signInDate
      pointsEarned
      consecutiveDays
      createdAt
    }
  }
`

const GET_SIGN_IN_STATS = gql`
  query GetSignInStats($userId: ID!) {
    signInStats(userId: $userId) {
      totalSignIns
      currentStreak
      longestStreak
      totalPointsEarned
      lastSignInDate
    }
  }
`

const GET_MONTHLY_SIGN_IN_CALENDAR = gql`
  query GetMonthlySignInCalendar($userId: ID!, $year: Int!, $month: Int!) {
    monthlySignInCalendar(userId: $userId, year: $year, month: $month) {
      year
      month
      signedDates
      consecutiveDays
    }
  }
`

/**
 * 签到系统 Composable
 */
export function useSignIn() {
  const { user, isAuthenticated } = useAuth()
  
  // 查询签到状态
  const { result: statusResult, loading: statusLoading, error: statusError, refetch: refetchStatus } = useQuery(
    GET_SIGN_IN_STATUS,
    () => ({
      userId: user.value?.id
    }),
    () => ({
      enabled: !!user.value?.id && isAuthenticated.value,
      fetchPolicy: 'cache-and-network'
    })
  )
  
  // 计算属性
  const canSignIn = computed(() => statusResult.value?.user?.canSignInToday ?? false)
  const consecutiveDays = computed(() => statusResult.value?.user?.consecutiveSignIns ?? 0)
  const lastSignInAt = computed(() => statusResult.value?.user?.lastSignInAt)
  
  // 签到 Mutation
  const { mutate: signIn, loading: signInLoading, error: signInError } = useMutation(SIGN_IN)
  
  // 执行签到
  async function performSignIn() {
    if (!canSignIn.value || signInLoading.value) {
      return {
        success: false,
        message: '今日已签到或正在处理中'
      }
    }
    
    try {
      const result = await signIn()
      const data = result?.data?.signIn
      
      if (data?.success) {
        // 刷新签到状态
        await refetchStatus()
        
        return {
          success: true,
          pointsEarned: data.pointsEarned,
          consecutiveDays: data.consecutiveDays,
          totalPoints: data.totalPoints,
          message: data.message || `签到成功！获得 ${data.pointsEarned} 积分`
        }
      } else {
        return {
          success: false,
          message: data?.message || '签到失败'
        }
      }
    } catch (error: any) {
      console.error('签到失败:', error)
      return {
        success: false,
        message: error.message || '签到失败，请稍后重试'
      }
    }
  }
  
  // 查询签到历史
  function getSignInHistory(limit = 20, offset = 0) {
    return useQuery(
      GET_SIGN_IN_HISTORY,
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
  
  // 查询签到统计
  function getSignInStats() {
    return useQuery(
      GET_SIGN_IN_STATS,
      () => ({
        userId: user.value?.id
      }),
      () => ({
        enabled: !!user.value?.id && isAuthenticated.value
      })
    )
  }
  
  // 查询月度签到日历
  function getMonthlyCalendar(year: number, month: number) {
    return useQuery(
      GET_MONTHLY_SIGN_IN_CALENDAR,
      () => ({
        userId: user.value?.id,
        year,
        month
      }),
      () => ({
        enabled: !!user.value?.id && isAuthenticated.value
      })
    )
  }
  
  return {
    // 数据
    canSignIn,
    consecutiveDays,
    lastSignInAt,
    statusLoading,
    statusError,
    signInLoading,
    signInError,
    
    // 方法
    performSignIn,
    refetchStatus,
    getSignInHistory,
    getSignInStats,
    getMonthlyCalendar
  }
}