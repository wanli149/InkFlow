import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

/**
 * 管理后台签到管理 Composable
 */
export function useSignInAdmin() {
  // 获取签到记录列表
  const getSignInRecords = (variables: any) => {
    return useQuery(gql`
      query GetSignInRecords($userId: ID, $startDate: DateTime, $endDate: DateTime, $limit: Int, $offset: Int) {
        signInRecords(userId: $userId, startDate: $startDate, endDate: $endDate, limit: $limit, offset: $offset) {
          id
          userId
          signInDate
          pointsEarned
          consecutiveDays
          createdAt
          user {
            id
            username
            displayName
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 获取签到奖励配置
  const getSignInRewardConfig = () => {
    return useQuery(gql`
      query GetSignInRewardConfig {
        signInRewardConfig {
          id
          name
          dailyRewards
          isActive
          createdAt
          updatedAt
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 获取签到统计
  const getSignInStats = (variables: any) => {
    return useQuery(gql`
      query GetSignInStats($startDate: DateTime, $endDate: DateTime) {
        signInStats(startDate: $startDate, endDate: $endDate) {
          totalSignIns
          uniqueUsers
          averageConsecutiveDays
          totalPointsIssued
          byConsecutiveDays {
            days
            count
          }
          topUsers {
            userId
            username
            consecutiveDays
            totalSignIns
            totalPoints
          }
          dailyStats {
            date
            signInCount
            uniqueUsers
            pointsIssued
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 更新签到奖励配置
  const updateSignInRewardConfig = () => {
    return useMutation(gql`
      mutation UpdateSignInRewardConfig($input: UpdateSignInRewardConfigInput!) {
        updateSignInRewardConfig(input: $input) {
          id
          name
          dailyRewards
          isActive
        }
      }
    `)
  }

  return {
    getSignInRecords,
    getSignInRewardConfig,
    getSignInStats,
    updateSignInRewardConfig
  }
}
