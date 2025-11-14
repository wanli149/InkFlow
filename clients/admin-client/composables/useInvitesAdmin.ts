import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

/**
 * 管理后台邀请管理 Composable
 */
export function useInvitesAdmin() {
  // 获取邀请记录列表
  const getInviteRecords = (variables: any) => {
    return useQuery(gql`
      query GetInviteRecords($inviterId: ID, $inviteeId: ID, $status: String, $limit: Int, $offset: Int) {
        inviteRecords(inviterId: $inviterId, inviteeId: $inviteeId, status: $status, limit: $limit, offset: $offset) {
          id
          inviterId
          inviteeId
          rewardPoints
          status
          createdAt
          updatedAt
          inviter {
            id
            username
            displayName
          }
          invitee {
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

  // 获取邀请奖励配置
  const getInviteRewardConfig = () => {
    return useQuery(gql`
      query GetInviteRewardConfig {
        inviteRewardConfig {
          id
          name
          registerReward
          firstPayReward
          inviteeRegisterReward
          inviteeFirstPayReward
          isActive
          createdAt
          updatedAt
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 获取邀请统计
  const getInviteStats = (variables: any) => {
    return useQuery(gql`
      query GetInviteStats($startDate: DateTime, $endDate: DateTime) {
        inviteStats(startDate: $startDate, endDate: $endDate) {
          totalInvites
          totalRegistered
          totalPaid
          conversionRate
          totalRewards
          topInviters {
            userId
            username
            inviteCount
            registeredCount
            paidCount
            totalRewards
          }
          dailyStats {
            date
            invites
            registered
            paid
            rewards
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 更新邀请奖励配置
  const updateInviteRewardConfig = () => {
    return useMutation(gql`
      mutation UpdateInviteRewardConfig($input: UpdateInviteRewardConfigInput!) {
        updateInviteRewardConfig(input: $input) {
          id
          name
          registerReward
          firstPayReward
          inviteeRegisterReward
          inviteeFirstPayReward
          isActive
        }
      }
    `)
  }

  return {
    getInviteRecords,
    getInviteRewardConfig,
    getInviteStats,
    updateInviteRewardConfig
  }
}
