import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

/**
 * 管理后台广告管理 Composable
 */
export function useAdsAdmin() {
  // 获取广告奖励配置列表
  const getAdRewardConfigs = () => {
    return useQuery(gql`
      query GetAdRewardConfigs {
        adRewardConfigs {
          id
          name
          requiredDuration
          dailyLimit
          cooldownSeconds
          isActive
          createdAt
          updatedAt
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 获取广告观看记录
  const getAdViews = (variables: any) => {
    return useQuery(gql`
      query GetAdViews($userId: ID, $adSlotId: ID, $limit: Int, $offset: Int) {
        adViews(userId: $userId, adSlotId: $adSlotId, limit: $limit, offset: $offset) {
          id
          userId
          adSlotId
          resourceId
          viewDuration
          isCompleted
          rewardGranted
          ipAddress
          createdAt
          user {
            id
            username
            displayName
          }
          resource {
            id
            title
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 获取广告统计
  const getAdStats = (variables: any) => {
    return useQuery(gql`
      query GetAdStats($startDate: DateTime, $endDate: DateTime) {
        adStats(startDate: $startDate, endDate: $endDate) {
          totalViews
          completedViews
          completionRate
          rewardsGranted
          byAdSlot {
            adSlotId
            views
            completedViews
            rewardsGranted
          }
          topUsers {
            userId
            username
            viewCount
          }
          dailyStats {
            date
            views
            completedViews
            rewardsGranted
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 创建广告奖励配置
  const createAdRewardConfig = () => {
    return useMutation(gql`
      mutation CreateAdRewardConfig($input: CreateAdRewardConfigInput!) {
        createAdRewardConfig(input: $input) {
          id
          name
          requiredDuration
          dailyLimit
          cooldownSeconds
          isActive
        }
      }
    `)
  }

  // 更新广告奖励配置
  const updateAdRewardConfig = () => {
    return useMutation(gql`
      mutation UpdateAdRewardConfig($id: ID!, $input: UpdateAdRewardConfigInput!) {
        updateAdRewardConfig(id: $id, input: $input) {
          id
          name
          requiredDuration
          dailyLimit
          cooldownSeconds
          isActive
        }
      }
    `)
  }

  // 删除广告奖励配置
  const deleteAdRewardConfig = () => {
    return useMutation(gql`
      mutation DeleteAdRewardConfig($id: ID!) {
        deleteAdRewardConfig(id: $id)
      }
    `)
  }

  return {
    getAdRewardConfigs,
    getAdViews,
    getAdStats,
    createAdRewardConfig,
    updateAdRewardConfig,
    deleteAdRewardConfig
  }
}
