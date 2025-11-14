import { useQuery, useMutation } from '@vue/apollo-composable'
import gql from 'graphql-tag'

/**
 * 管理后台资源管理 Composable
 */
export function useResourcesAdmin() {
  // 获取资源列表
  const getResourceLinks = (variables: any) => {
    return useQuery(gql`
      query GetResourceLinks($postId: ID, $platform: String, $limit: Int, $offset: Int) {
        resourceLinks(postId: $postId, platform: $platform, limit: $limit, offset: $offset) {
          id
          postId
          title
          description
          platform
          url
          password
          fileSize
          fileType
          linkStatus
          lastCheckedAt
          isFree
          requireAd
          requireAdForRepeat
          directPrice
          pointsPrice
          dailyViewLimit
          viewCount
          accessCount
          revenue
          createdAt
          updatedAt
          post {
            id
            title
          }
        }
      }
    `, variables, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 获取资源详情
  const getResourceLink = (id: string) => {
    return useQuery(gql`
      query GetResourceLink($id: ID!) {
        resourceLink(id: $id) {
          id
          postId
          title
          description
          platform
          url
          password
          fileSize
          fileType
          linkStatus
          lastCheckedAt
          isFree
          requireAd
          requireAdForRepeat
          directPrice
          pointsPrice
          dailyViewLimit
          viewCount
          accessCount
          revenue
          createdAt
          updatedAt
        }
      }
    `, { id }, {
      fetchPolicy: 'network-only'
    })
  }

  // 获取资源访问记录
  const getResourceAccessRecords = (variables: any) => {
    return useQuery(gql`
      query GetResourceAccessRecords($resourceId: ID, $userId: ID, $limit: Int, $offset: Int) {
        resourceAccessRecords(resourceId: $resourceId, userId: $userId, limit: $limit, offset: $offset) {
          id
          userId
          resourceId
          accessType
          paymentMethod
          amount
          pointsUsed
          ipAddress
          userAgent
          linkExpiresAt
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

  // 获取资源统计
  const getResourceStats = (variables: any) => {
    return useQuery(gql`
      query GetResourceStats($startDate: DateTime, $endDate: DateTime) {
        resourceStats(startDate: $startDate, endDate: $endDate) {
          totalResources
          totalAccess
          totalRevenue
          directPayRevenue
          pointsRevenue
          byPlatform {
            platform
            count
            accessCount
            revenue
          }
          topResources {
            id
            title
            accessCount
            revenue
          }
          dailyStats {
            date
            accessCount
            revenue
          }
        }
      }
    `, variables, {
      fetchPolicy: 'network-only'
    })
  }

  // 更新资源
  const updateResourceLink = () => {
    return useMutation(gql`
      mutation UpdateResourceLink($id: ID!, $input: UpdateResourceLinkInput!) {
        updateResourceLink(id: $id, input: $input) {
          id
          title
          platform
          isFree
          directPrice
          pointsPrice
          linkStatus
        }
      }
    `)
  }

  // 删除资源
  const deleteResourceLink = () => {
    return useMutation(gql`
      mutation DeleteResourceLink($id: ID!) {
        deleteResourceLink(id: $id)
      }
    `)
  }

  // 检查资源链接
  const checkResourceLink = () => {
    return useMutation(gql`
      mutation CheckResourceLink($id: ID!) {
        checkResourceLink(id: $id) {
          id
          linkStatus
          lastCheckedAt
        }
      }
    `)
  }

  // 获取资源平台列表（占位方法）
  const getResourcePlatforms = () => {
    return useQuery(gql`
      query GetResourcePlatforms {
        resourcePlatforms {
          id
          name
          code
          icon
          isActive
        }
      }
    `, {}, {
      fetchPolicy: 'cache-and-network'
    })
  }

  // 更新资源平台（占位方法）
  const updateResourcePlatform = () => {
    return useMutation(gql`
      mutation UpdateResourcePlatform($id: ID!, $input: UpdateResourcePlatformInput!) {
        updateResourcePlatform(id: $id, input: $input) {
          id
          name
          isActive
        }
      }
    `)
  }

  return {
    getResourceLinks,
    getResourceLink,
    getResourceAccessRecords,
    getResourceStats,
    updateResourceLink,
    deleteResourceLink,
    checkResourceLink,
    getResourcePlatforms,
    updateResourcePlatform
  }
}
