import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

/**
 * 管理后台积分管理 Composable
 */
export function usePointsAdmin() {
  // 获取积分套餐列表
  const getPointsPackages = () => {
    return useQuery(gql`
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
          createdAt
          updatedAt
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 创建积分套餐
  const createPointsPackage = () => {
    return useMutation(gql`
      mutation CreatePointsPackage($input: CreatePointsPackageInput!) {
        createPointsPackage(input: $input) {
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
    `)
  }

  // 更新积分套餐
  const updatePointsPackage = () => {
    return useMutation(gql`
      mutation UpdatePointsPackage($id: ID!, $input: UpdatePointsPackageInput!) {
        updatePointsPackage(id: $id, input: $input) {
          id
          name
          points
          price
          bonus
          isActive
          sortOrder
        }
      }
    `)
  }

  // 删除积分套餐
  const deletePointsPackage = () => {
    return useMutation(gql`
      mutation DeletePointsPackage($id: ID!) {
        deletePointsPackage(id: $id)
      }
    `)
  }

  // 获取积分交易记录
  const getPointsTransactions = (variables: any) => {
    return useQuery(gql`
      query GetPointsTransactions($limit: Int, $offset: Int, $userId: ID, $type: PointsTransactionType) {
        pointsTransactions(limit: $limit, offset: $offset, userId: $userId, type: $type) {
          id
          userId
          type
          amount
          balance
          reason
          relatedOrderId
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

  // 手动调整用户积分
  const adjustUserPoints = () => {
    return useMutation(gql`
      mutation AdjustUserPoints($userId: ID!, $amount: Int!, $reason: String!) {
        adjustUserPoints(userId: $userId, amount: $amount, reason: $reason) {
          success
          newBalance
          transaction {
            id
            amount
            balance
            reason
            createdAt
          }
        }
      }
    `)
  }

  // 获取积分兑换配置
  const getPointsExchangeConfig = () => {
    return useQuery(gql`
      query GetPointsExchangeConfig {
        pointsExchangeConfig {
          id
          exchangeRate
          minPurchase
          maxPurchase
          isActive
          updatedAt
          updatedBy
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 更新积分兑换配置
  const updatePointsExchangeConfig = () => {
    return useMutation(gql`
      mutation UpdatePointsExchangeConfig($input: UpdatePointsExchangeConfigInput!) {
        updatePointsExchangeConfig(input: $input) {
          id
          exchangeRate
          minPurchase
          maxPurchase
          isActive
        }
      }
    `)
  }

  // 获取积分统计
  const getPointsStats = (variables: any) => {
    return useQuery(gql`
      query GetPointsStats($startDate: DateTime, $endDate: DateTime) {
        pointsStats(startDate: $startDate, endDate: $endDate) {
          totalIssued
          totalConsumed
          totalPurchased
          totalUsers
          averageBalance
          transactionsByType {
            type
            count
            amount
          }
          dailyStats {
            date
            issued
            consumed
            purchased
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  return {
    getPointsPackages,
    createPointsPackage,
    updatePointsPackage,
    deletePointsPackage,
    getPointsTransactions,
    adjustUserPoints,
    getPointsExchangeConfig,
    updatePointsExchangeConfig,
    getPointsStats
  }
}
